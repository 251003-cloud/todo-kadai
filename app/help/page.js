export const metadata = {
  title: '使い方 | TODOアプリ',
}

export default function HelpPage() {
  return (
    <main className="container">
      <h1>使い方</h1>
      <h2>メモ帳</h2>
      <ul>
        <li>入力欄にやることを書いて Enter で追加</li>
        <li>チェックボックスで完了 / 未完了を切り替え</li>
        <li>「削除」ボタンで消去</li>
      </ul>
      <h2>カレンダー</h2>
      <ul>
        <li>年月をクリックすることで任意の年月に移動できる</li>
        <li>日付のマス目をクリックすることで予定が書ける</li>
        <li>マス目の予定をクリックすることで削除できる</li>
      </ul>

    </main>
  )
}
