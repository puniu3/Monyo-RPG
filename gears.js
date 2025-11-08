// 装備アイテムの定義
// name: 内部ID, value: 売買価格, label: 表示名, type: 装備部位,
// damage: 武器のダメージ[最小, 最大, 回数], effects: 常時効果
// dodge/bolt/heal/attack/parry: 特定アクション時の効果
export default [
    // 体防具
    {name: "leather", value: 10, label: "かわよろい", type: "body", effects: [{type: "dodge", amount: 0.1}]},  // 回避+10%
    {name: "plate", value: 20, label: "むねあて", type: "body", effects: [{type: "hp", amount: 0.2}]},  // HP+20%
    {name: "robe", value: 10, label: "ローブ", type: "body", effects: [{type: "spell", amount: 0.25}, {type: "hp", amount: -0.1}]},  // 術力+25%, HP-10%
    {name: "paladin", value: 50, label:"せいきしのよろい", type:"body", effects:[{type:"hp", amount:.1}], heal:[{type:"dodge", amount:.5, duration:1}]},  // HP+10%, 回復時に回避+50%(1ターン)

    // 頭防具
    {name: "helm", value: 10, label: "かぶと", type: "head", effects: [{type: "hp", amount: 0.1}]},  // HP+10%
    {name: "hat", value: 10, label: "とんがりぼうし", type: "head", effects: [{type: "spell", amount: 0.15}]},  // 術力+15%
    {name: "saint", value: 40, label: "せいじゃのかんむり", type: "head", effects:[{type: "hp", amount: .1}], heal:[{type: "sheal", amount: 1}]},  // HP+10%, 回復量+1

    // 足防具
    {name: "ranger", value: 30, label: "のぶせのくつ", type: "feet", effects:[{type: "dodge", amount: 0.1}], heal:[{type:"sheal", amount: -1}]},  // 回避+10%, 回復量-1
    {name: "greaves", value: 30, label:"すねあて", type:"feet", effects:[{type:"hp", amount:.1}]},  // HP+10%

    // 主武器
    {name: "sword", value: 45, label: "ぎんのつるぎ", type: "primary", damage: [3, 6, 2], effects:[]},  // ダメージ6-12
    {name: "rapier", value: 30, label: "レイピア", type: "primary", damage: [2, 5, 2], effects:[], dodge:[{type: "damage", amount: 0.5, duration: 2}]},  // ダメージ4-10, 回避時に攻撃力+50%(2ターン)
    {name: "thor", value: 40, label: "トールハンマー", type: "primary", damage:[1, 15, 1], effects:[], bolt:[{type: "damage", amount: .5, duration: 2}]},  // ダメージ1-15, 雷魔法使用時に攻撃力+50%(2ターン)
    {name: "rod", value: 10, label: "つえ", type: "primary", damage:[1, 3, 2], effects:[], attack:[{type: "spell", amount: .5, duration: 3}]},  // ダメージ2-6, 攻撃時に術力+50%(3ターン)

    // 副武器
    {name: "idol", value: 20, label: "ひすいのぐうぞう", type: "secondary", effects:[], bolt:[{type: "sdamage", amount: 2}, {type: "dodge", amount: -0.25, duration: 3}]},  // 雷魔法使用時に追加ダメージ+2, 回避-25%(3ターン)
    {name: "goblet", value: 30, label: "ちのさかずき", type: "secondary", effects:[], heal:[{type: "sdamage", amount: 2}]},  // 回復時に追加ダメージ+2
    {name: "talisman", value: 20, label: "まよけ", type: "secondary", effects:[], parry:[{type:"spell", amount:.25, duration:3}]},  // 防御時に術力+25%(3ターン)
    {name: "shield", value: 20, label:"たて", type:"secondary", effects:[{type:"dodge", amount:.05}]}  // 回避+5%
];