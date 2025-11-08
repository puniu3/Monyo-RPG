// ゲームで使用するユーティリティ関数群
import gears from "./gears.js";
export {round, rnd, attack, pickRnd, sum, multiplier, maxHp, level, gearEffects, gear, describe, wear, stats, label, weaponDmg, loot, tryPush, player};

// 確率的な丸め処理（小数部分を確率として扱う）
// 例：2.3 → 30%の確率で3、70%の確率で2
const round = n => Math.random() < (n - Math.floor(n)) ? Math.ceil(n) : Math.floor(n);

// min以上max以下のランダムな整数を返す
const rnd = (min, max) => Math.floor(Math.random() * (max + 1 - min)) + min;

// 配列からランダムに1要素を選択
const pickRnd = arr => arr[Math.random() * arr.length | 0];

// 攻撃ダメージの計算（min～maxの範囲でblows回攻撃し、合計値を返す）
const attack = (min, max, blows) => Array(blows).fill(0).map(_ => rnd(min, max)).reduce((a, b) => a + b);

// 特定タイプの効果の合計値を計算（上限設定可能）
const sum = (effects, type, ceil) => {
    const subtotal = effects.filter(e => e.type === type).map(e => e.amount).reduce((a, b) => a + b, 0);
    return ceil === undefined ? subtotal : Math.min(ceil, subtotal);
}

// 効果の合計値を乗数として扱う（1 + sum）
const multiplier = (effects, type, ceil) => sum(effects, type, ceil) + 1;

// プレイヤーの最大HPを計算（効果の影響を含む）
const maxHp = pl => Math.ceil(pl.maxHp * multiplier(pl.effects, "hp"));

// レベルアップに必要な経験値テーブル
const lvTable = [0, 3, 10, 20, 38];
// 経験値からレベルを計算
const level = xp => lvTable.filter(req => req <= xp).length;

// アイテム名から効果を取得（持続時間を無限に設定）
const gearEffect = name => (gears.find(g => g.name === name).effects.map(e => ({...e, duration: Infinity})));

// 装備中のアイテム全ての効果を取得
const gearEffects = map => [...map.values()].map(gearEffect).flat();

// 装備中の武器のダメージを取得（武器がない場合はデフォルト値）
const weaponDmg = map => map.has("primary") ? gear(map.get("primary")).damage : [1, 4, 2];

// アイテム名からアイテムデータを取得
const gear = name => gears.find(g => g.name === name);

// 効果を説明文に変換
const describeEffect = e => label(e.type) + (e.amount >= 0 ? "+" : "") + `${["sdamage", "sheal"].includes(e.type) ? e.amount : (e.amount * 100 + "%")}` + (e.duration ? `(${e.duration}ターン)` : "");

// アイテムの常時効果を説明文に変換
const name2Effect = name => gear(name).effects.map(describeEffect).reduce((a, b) => a + " " + b, "");

// アイテムの攻撃力を説明文に変換
const name2Dmg = name => gear(name).damage ? `こうげきりょく：${gear(name).damage[0] * gear(name).damage[2]}-${gear(name).damage[1] * gear(name).damage[2]}` : "";

// アイテムの回避時効果を説明文に変換
const name2OnDodge = name => gear(name).dodge ? ` かいひじ：${gear(name).dodge.map(describeEffect)}` : "";

// アイテムの雷魔法使用時効果を説明文に変換
const name2OnBolt = name => gear(name).bolt ? ` いなずま：${gear(name).bolt.map(describeEffect)}` : "";

// アイテムの回復使用時効果を説明文に変換
const name2OnHeal = name => gear(name).heal ? ` かいふく：${gear(name).heal.map(describeEffect)}` : "";

// アイテムの攻撃時効果を説明文に変換
const name2OnAttack = name => gear(name).attack ? ` なぐる：${gear(name).attack.map(describeEffect)}` : "";

// アイテムの防御時効果を説明文に変換
const name2OnParry = name => gear(name).parry ? ` ぼうぎょ：${gear(name).parry.map(describeEffect)}` : "";

// アイテムの完全な説明を生成（名前+全効果）
const describe = name => label(name) + " " + name2Dmg(name) + name2Effect(name) + name2OnDodge(name) + name2OnBolt(name) + name2OnHeal(name) + name2OnAttack(name) + name2OnParry(name);

// 効果の持続時間を減らし、期限切れの効果を削除
const wear = effects => effects.map(e => ({...e, duration: e.duration - 1})).filter(({duration}) => duration > 0);

// プレイヤーの現在のステータスを文字列で表示
const stats = pl =>{
    const hp = `たいりょく：${pl.hp}/${maxHp(pl)}`;
    const dm = multiplier(pl.effects, "damage");
    const damage = dm === 1 ? "" : `\nこうげきりょく：${Math.round(dm * 100)}%`;
    const s = multiplier(pl.effects, "spell");
    const spell = s === 1 ? "" : `\nじゅついりょく：${Math.round(s * 100)}%`;
    const d = sum(pl.effects, "dodge");
    const dodge = d === 0 ? "" : `\nかいひ：${Math.round(d * 100)}%`;
    return hp + damage + spell + dodge;
}

// 内部名を日本語ラベルに変換
const label = word => {
    const dict = new Map([
        ["primary", "みぎて"],
        ["secondary", "ひだりて"],
        ["head", "あたま"],
        ["body", "からだ"],
        ["feet", "あし"],
        ["hp", "たいりょく"],
        ["dodge", "かいひ"],
        ["spell", "じゅついりょく"],
        ["damage", "こうげきりょく"],
        ["sdamage", "ついかダメージ"],
        ["sheal", "かいふく"]]);
    return dict.get(word) || (gear(word) ? gear(word).label : "");
}

// ランダムなアイテムを戦利品として取得
const loot = () => pickRnd(gears);

// アイテムが未定義でない場合のみ配列に追加
const tryPush = (arr, item) => {if(item !== undefined) arr.push(item);}

// プレイヤーオブジェクトの生成（経験値と装備から全ステータスを計算）
const player = (xp, equipment) =>{
    const pl ={
        maxHp: level(xp) + 9,  // 最大HP = レベル + 9
        effects: gearEffects(equipment),  // 装備の常時効果
        damage: weaponDmg(equipment),  // 武器のダメージ
        onDodge: [...equipment.values()].map(gear).filter(e => e.dodge).map(e => e.dodge).flat(),  // 回避時効果
        onBolt: [...equipment.values()].map(gear).filter(e => e.bolt).map(e => e.bolt).flat(),  // 雷魔法時効果
        onHeal: [...equipment.values()].map(gear).filter(e => e.heal).map(e => e.heal).flat(),  // 回復時効果
        onAttack: [...equipment.values()].map(gear).filter(e => e.attack).map(e => e.attack).flat(),  // 攻撃時効果
        onParry: [...equipment.values()].map(gear).filter(e => e.parry).map(e => e.parry).flat(),  // 防御時効果
    };
        pl.hp = maxHp(pl);  // 現在HPを最大HPで初期化
        return pl;
}