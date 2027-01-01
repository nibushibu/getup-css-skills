/**
 * Stylelint の設定のひな形。
 *
 * 「詳細度を低く揃え、カスケードレイヤーと記述順で優先順を管理する」という前提は、
 * 規律で守るものだが、破られたことに気づけるよう、機械的に検査できるものはここで縛る。
 *
 * この設定は方針（Agent Skill `getup-css` の SKILL.md）を確かめる補助で、方針そのものではない。
 * 検査で区別できないものは書く側が守る。検査が方針より厳しく、方針どおりのセレクタが
 * エラーになるときは、理由を書いた無効化コメントで通す。CSS のコメントに、
 * `stylelint-disable-next-line <ルール名> -- <理由>` と書く。
 *
 * 必要なパッケージ：stylelint（18 以上）、stylelint-config-standard（41 以上）
 *
 * @type {import("stylelint").Config}
 */
export default {
  extends: ["stylelint-config-standard"],

  // 無効化コメントには理由（`-- 理由`）を必ず書く
  reportDescriptionlessDisables: true,

  rules: {
    /*
     * 詳細度の上限。
     *
     * 基本は [0,1,0]（クラス 1 つ）。その要素自身の状態（`:hover` や `[aria-expanded]` など）を
     * 重ねると [0,2,0] になるので、そこまでを許す。流れの先頭の余白の打ち消し
     * （`.c-article > :first-child`）も [0,2,0] で書く。
     * 疑似要素の分（[0,0,1]）は数えないので、上限は [0,2,1] にする（`.c-a:hover::before`）。
     * Stylelint では、状態を重ねた [0,2,0] と、`.c-a .c-b` のような組み合わせの [0,2,0] を
     * 区別できない（18 で `ignoreSelectors` がなくなった）。[0,0,1] が疑似要素か、
     * 要素セレクタ（`.c-menu a:hover`）かも区別できない。組み合わせと要素セレクタを書かないことは、書く側が守る。
     * 超えそうな場合は、詳細度を上げるのではなく、次のどれかで解決する。
     *   - 条件を `:where()` に入れる
     *   - 対象の要素にクラスを与える
     *   - 後ろのレイヤーへ移す
     */
    "selector-max-specificity": "0,2,1",

    // ID セレクタは詳細度が跳ね上がり、順序による管理が破綻するため使わない
    "selector-max-id": 0,

    /*
     * `div.c-foo` のような型修飾。詳細度を無駄に上げるうえ、要素を固定してしまう。
     * `:where()` の中の型（`.c-foo:where(ul)`）も検査されるが、こちらは詳細度に数えないので、
     * 要素を固定してよい理由があれば、無効化コメントで通す。
     * 属性との組み合わせ（`:where(iframe[src*="youtube"])`）は検査しない。属性は特定の要素と結び付いて
     * いることが多く、要素名を添えるのが自然なため。`:where()` に入れることは、書く側が守る。
     */
    "selector-no-qualifying-type": [true, { ignore: ["attribute"] }],

    // 優先順はレイヤーと記述順で決める。`!important` はその仕組みを迂回する
    "declaration-no-important": true,

    /*
     * クラス名の接頭辞をレイヤー名に対応させる規約。
     *   l- : layout
     *   c- : components
     *   u- : utilities
     * 続けて BEM 風の `__element` / `--modifier` を任意で付けられる。
     */
    "selector-class-pattern": [
      "^(l|c|u)-[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z][a-z0-9]*(?:-[a-z0-9]+)*)?(?:--[a-z][a-z0-9]*(?:-[a-z0-9]+)*)?$",
      {
        message: (selector) =>
          `クラス名 "${selector}" はレイヤーの接頭辞（l- / c- / u-）から始めてください`,
      },
    ],

    /*
     * カスタムプロパティ名の規約。
     *   --space, --color-foreground : トークン（分類の名前で始める。tokens.css にだけ置く）
     *   --nav-inset                  : 部品の引数（block 名で始める。親が渡す。:root には置かない）
     *   --_grid-min, --_heading-size : その部品の中だけで使う調整用の値（名前に block 名を含める）
     * stylelint-config-standard の既定（kebab-case）を、先頭の `_` を許す形に広げている。
     */
    "custom-property-pattern": [
      "^_?[a-z][a-z0-9]*(?:-[a-z0-9]+)*$",
      {
        message: (name) =>
          `カスタムプロパティ名 "${name}" は kebab-case（ローカルな値は先頭に _）で書いてください`,
      },
    ],

    /*
     * バンドラに解決させるため、`@import "./foo.css"` の文字列表記を使う。
     * stylelint-config-standard の既定は `url()` 表記。
     */
    "import-notation": "string",

    /*
     * トークンは種類ごとに空行で区切って読むものなので、
     * 「カスタムプロパティの間に空行を入れない」という規則は外す。
     */
    "custom-property-empty-line-before": null,

    /*
     * 「詳細度の低いセレクタを、高いセレクタより後に書いてはいけない」という規則。
     * 詳細度ではなくレイヤーと記述順で優先順を決める前提と噛み合わないため、無効にする。
     */
    "no-descending-specificity": null,
  },
};
