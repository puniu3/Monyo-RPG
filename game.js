// 必要なユーティリティ関数と敵キャラクターをインポート
import {round, rnd, attack, pickRnd, sum, multiplier, maxHp, level, gearEffects, gear, describe, wear, stats, label, weaponDmg, loot, tryPush, player} from "./utils.js";
import {orc} from "./creatures.js";

// メインゲームのジェネレータ関数（状態管理用）
export default function*(){
    // ゲーム状態の初期化
    let day = 1;              // 現在の日数
    let xp = 0;               // 経験値
    let gold = 0;             // 所持金
    let armory = [];          // 倉庫内のアイテム
    let stock = [];           // 店の在庫
    let equipment = new Map([["body", "leather"]]);  // 装備中のアイテム（初期装備：革鎧）

    // メインゲームループ
    while(true){
        // 村でのメニューループ
        while(true){
            // メニューオプション（3日目以降はショップが利用可能）
            const options = ["もぐる", "そうび", ...(day >= 3 ? ["おみせ"] : [])];
            const cmd = yield [`${day}にちめ レベル${level(xp)} ${gold ? "$" + gold : ""}`, ...options];

            if(cmd === 1) break; // ダンジョンに行く
            if(cmd === 2){ // 装備画面
                // 各装備スロット（右手、左手、頭、体、足）を順番に処理
                for(let type of ["primary", "secondary", "head", "body", "feet"].filter(t => equipment.has(t) || armory.some(g => gear(g).type === t))){

                    // そのスロット用のアイテム一覧（装備中 + 倉庫内）を取得
                    const options = [...(equipment.has(type) ? [equipment.get(type)] : []), ...armory.filter(g => gear(g).type === type)];
                    const eqp = yield [label(type) + "：", ...options.map((g, i) => (equipment.has(type) && i === 0 ? "E" : "") + describe(g)), "そうびしない"];

                    // 現在の装備を倉庫に戻す
                    tryPush(armory, equipment.get(type));
                    if(eqp === options.length + 1){
                        // 装備しない場合はスロットを空にする
                        equipment.delete(type);
                    }else{
                        // 選択したアイテムを装備し、倉庫から削除
                        equipment.set(type, options[eqp - 1]);
                        armory.splice(armory.indexOf(options[eqp - 1]), 1);
                    }
                }
            }


            if(cmd === 3){ // ショップ
                while(true){
                    const c = yield [`いらっしゃい`, "かう", "うる", "さよなら"];
                    if(c === 3) break; // ショップを出る
                    if(c === 1){ // アイテムを買う
                        const d = yield [`どれをかう？ $${gold}`, ...stock.map(g => `$${gear(g).value} ` + describe(g)), "やめとく"];
                        if(d <= stock.length){
                            if(gold < gear(stock[d - 1]).value) yield [`おかねがたりないよ`, "つづける"];
                            else{
                                // お金を支払い、アイテムを倉庫に追加
                                gold -= gear(stock[d - 1]).value;
                                armory.push(...stock.splice(d - 1, 1));
                                yield [`まいどあり`, "つづける"];
                            }
                        }
                    }
                    if(c === 2){ // アイテムを売る
                        const d = yield [`どれをうる？`, ...armory.map(g =>`$${gear(g).value / 2 | 0} ${describe(g)}`), ...(armory.length > 1 ? ["ぜんぶ"] : []), "やめとく"];
                        if(armory.length > 1 && d === armory.length + 1){
                            // 全てのアイテムを売る
                            const gain = stock.map(gear).map(g => g.value / 2 | 0).reduce((a, b) => a + b);
                            gold += gain;
                            armory = [];
                            yield [`ぜんぶで$${gain}になった`, "つづける"]
                        }
                        if(d <= armory.length){
                            // 選択したアイテムを半額で売る
                            const gain = gear(stock[d - 1]).value / 2 | 0;
                            gold += gain;
                            armory.splice(d - 1, 1);
                            yield [`$${gain}でうれた`, "つづける"];
                        }
                    }
                }
            }
        }

        // ダンジョン探索開始
        let pl = player(xp, equipment);  // プレイヤーの状態を初期化
        let kills = 0;                   // 倒した敵の数

        // 戦闘ループ
        while(true){
            let enemy = {...orc, effects:[]};  // 敵を生成
            yield [enemy.label + "がおそってきた！", "たたかう"];

            // プレイヤーのターン
            while(pl.hp > 0){
                pl.effects = wear(pl.effects);  // 効果の持続時間を減らす


                let cmd = yield [stats(pl) + `\nてき：${enemy.label}`, "なぐる", "かいふく", "いなずま", "ぼうぎょ"];
                if(cmd === 1){ // なぐる
                    // 攻撃ダメージを計算して敵に与える
                    const dmg = round(attack(...pl.damage) * multiplier(pl.effects, "damage"));
                    enemy.hp -= dmg;
                    pl.effects.push(...pl.onAttack.filter(e => !["sdamage", "sheal"].includes(e.type)));
                    yield [`ぽかっすかっ！${dmg}のダメージ！${enemy.hp > 0 ? "" : enemy.label + "はうごかなくなった！"}`, "つづける"];
                }else if(cmd === 2){ // かいふく
                    // 回復量を計算してHPを回復
                    const rst = round((rnd(3, 8) + sum(pl.onHeal, "sheal")) * multiplier(pl.effects, "spell"));
                    pl.hp = Math.min(maxHp(pl), pl.hp + rst);

                    // 追加ダメージがある場合は敵にダメージ
                    const dmg = round(multiplier(pl.effects, "spell") * sum(pl.onHeal, "sdamage"));
                    enemy.hp -= dmg;

                    // 回復使用のペナルティを追加（術力-25%、最大HP-4%）
                    pl.effects.push({type: "spell", amount: -0.25, duration: 3},{type: "hp", amount: -0.04, duration: Infinity});
                    pl.effects.push(...pl.onHeal.filter(e => !["sdamage", "sheal"].includes(e.type)));

                    let msg = dmg ? `\nさらに${dmg}のダメージをあたえた！` : "";
                    if(enemy.hp <= 0) msg += `${enemy.label}はしなびきった！`;

                    yield [`いたいのとんでけ！${rst}のたいりょくをかいふく！${msg}`, "つづける"];
                }else if(cmd === 3){ // いなずま
                    // 雷魔法のダメージを計算
                    const dmg = round((6 + sum(pl.onBolt, "sdamage")) * multiplier(pl.effects, "spell"));
                    enemy.hp -= dmg;
                    pl.effects.push({type: "spell", amount: -0.25, duration: 4});  // 術力-25%のペナルティ
                    pl.effects.push(...pl.onBolt.filter(e => !["sdamage", "sheal"].includes(e.type)));
                    yield [`ニンポをつかうぞ！${dmg}のダメージ！${enemy.hp > 0 ? "" : enemy.label + "はうごかなくなった！"}`, "つづける"];
                }else if(cmd === 4){ // ぼうぎょ
                    // 防御態勢をとり、回避率を上げる
                    pl.effects.push({type: "dodge", amount: 0.5, duration: 2});
                    pl.effects.push(...pl.onParry.filter(e => !["sdamage", "sheal"].includes(e.type)));
                    yield ["みがまえて こうげきをかわしやすくなった！", "つづける"];
                }
                if(enemy.hp <= 0 || pl.hp <= 0) break;  // 戦闘終了判定

                // 敵のターン
                if(Math.random() > sum(pl.effects, "dodge", 0.75)){
                    // 攻撃が命中
                    const dmg = pickRnd(enemy.damage);
                    pl.hp -= dmg;
                    yield [`がすっ！${dmg}のダメージをうけた！${pl.hp > 0 ? "" : "やられてしまった！"}`, "つづける"];
                }else{
                    // 攻撃を回避
                    pl.effects.push(...pl.onDodge);
                    yield [`ひらり！こうげきをかわした！`, "つづける"];
                }
            }

            // プレイヤーが死亡した場合、ゲームオーバー
            if(pl.hp <= 0) return [`しんでしまった..`];

            ++kills;  // 倒した敵をカウント
            const cmd = yield ["たたかいはおわった！", "すすむ", "もどる"];
            if(cmd === 2) break;  // 村に戻る

            // 次の戦闘に備えて少し回復
            pl.hp = Math.min(maxHp(pl), pl.hp + round(maxHp(pl) * 0.25));
            pl.effects = wear(pl.effects);
        }

        // ダンジョンから帰還後の処理
        const xpGained = kills;
        yield [`ぶじにかえってきた..\n${kills}たいのてきをたおし ${xpGained}のけいけんをえた${level(xp) < level(xp + xpGained) ? "\nレベルがあがった！" : ""}`, "つづける"];
        xp += xpGained;  // 経験値を加算
        ++day;           // 日数を進める

        // 3体以上倒した場合、戦利品を獲得
        if(kills >= 3){
            const l = loot();
            armory.push(l.name);
            yield [`こんかいの ぶんどりひん：${l.label}`, "つづける"];
        }

        // ショップの在庫を更新（ランダムなアイテムを追加、最大3個まで）
        const m = loot();
        if(!stock.includes(m.name) && !armory.includes(m.name) && ![...equipment.values()].includes(m.name))
            stock.push(m.name);
        stock = stock.slice(-3);  // 最新の3個だけ保持
    }
}