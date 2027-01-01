---
name: convention-react-component
description: React Component を追加・変更・レビューするときのコーディング規約です。props の型名と受け取り方、props の参照方法、定義の方法を揃えます。
---

# React Component

- コンポーネント固有の props は、関数の外で名前付きの `interface` または `type` として定義します。
  公開コンポーネントの型には、ファイル内で区別できる限り `Props` を使います。
  複数の型を区別する必要がある場合は、補助コンポーネントや複数ある公開コンポーネントに `ComponentNameProps` のような具体的な名前を付けます。
- React コンポーネントは通常の関数にし、戻り値の型は通常、推論に任せます。`React.FC` は使いません。
- 引数は `props` として受け取り、必要なフィールドは関数本体で分割代入します。
- 親から一度呼ばれるだけで、親が持つデータを表示用の props に詰め替えるだけの補助コンポーネントは、分割する理由がなければ親にまとめます。

```tsx
interface Props {
  name: string;
  description?: string;
}

export function SomeComponent(props: Props) {
  const { name, description = "this is good component" } = props;
  return (
    <div>
      <h2>{name}</h2>
      <p>{description}</p>
    </div>
  );
}
```
