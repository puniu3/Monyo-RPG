// UIとイベント処理を管理するモジュール
import generateState from "./game.js";

// DOM要素の取得
const tx = document.querySelector("textarea");  // テキストエリア（ゲームログ表示用）
const btns = document.querySelectorAll("button");  // ボタン群

// 各ボタンにクリックイベントを設定
btns.forEach((b, idx) => b.addEventListener("click", () => handleCmd(idx + 1)));

// キーボード入力のイベントリスナー
window.addEventListener("keydown", handleKeydown);
window.addEventListener("keyup", handleKeyup);

// キー入力の連打防止用フラグ
let hold = Array(10).fill(false);

// キーダウン時の処理（数字キーでコマンド選択）
function handleKeydown(e){
    if(!e.code.startsWith("Digit")) return;  // 数字キー以外は無視

    const n = parseInt(e.code[5]);  // 押された数字を取得
    if(!hold[n]){
        handleCmd(n);  // コマンド実行
        hold[n] = true;  // 連打防止フラグを立てる
    }
}

// キーアップ時の処理（連打防止フラグをリセット）
function handleKeyup(e){
    if(e.code.startsWith("Digit")) hold[e.code[5]] = false;
}

// テキストエリアに文字列を追加
function print(msg){
	tx.innerHTML += msg;
	tx.scrollTop = tx.scrollHeight;  // 自動スクロール
}

// テキストエリアに改行付きで文字列を追加
function println(msg){ print((tx.innerHTML === "" ? "" : "\n") + msg); }

// ゲーム状態のジェネレータを初期化
const state = generateState();
let options = 1;  // 現在の選択肢の数
handleCmd();  // 初回実行

// コマンド処理関数
function handleCmd(n){
	if(n > options) return;  // 無効な選択肢は無視

	// ゲーム状態を進めて次の表示内容を取得
	const next = state.next(n).value;
	options = next.length - 1;  // 選択肢の数を更新
	println(next[0]);  // メッセージを表示
	for(let i = 1; i < next.length; ++i)
		println(i + ") " + next[i]);  // 選択肢を表示

	// 選択肢の数に応じてボタンの表示/非表示を切り替え
    btns.forEach((b, idx) => b.hidden = options < idx + 1);
}