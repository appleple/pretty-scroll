# Pretty Scroll
A library to make an element follow you as you scroll

## Demos

- [https://codepen.io/appleple/pen/LeZWjm](https://codepen.io/appleple/pen/LeZWjm)
- [https://codepen.io/appleple/pen/jYrBKr](https://codepen.io/appleple/pen/jYrBKr)

## Installation
- [npm](https://www.npmjs.com/package/pretty-scroll)
- [standalone](https://unpkg.com/pretty-scroll/js/pretty-scroll.js)

via npm
```shell
npm install pretty-scroll --save
```

or yarn

```shell
yarn add pretty-scroll
```

### Basic

```html
<div class="js-container">
  <div class="main">
  </div>
  <div class="sub">
    <div class="js-sidebar">
      <!-- contents here -->
    </div>
  </div>
</div>
```

```js
new PrettyScroll('.js-sidebar', {
  container: '.js-container',
  breakpoint: 575, // stop running the js when the window size is smaller than 575px
  offsetTop: 20, // space between the sticky element and the top of the window
  offsetBottom: 20, // space between the sticky element and the bottom of the window
  condition: () => true // you can disable the sticky behavior by returning false, it will be executed when you scroll.
});
```

### jQuery

```html
<script src="https://unpkg.com/jquery/dist/jquery.min.js"></script>
<script src="https://unpkg.com/pretty-scroll/js/jquery-pretty-scroll.min.js"></script>
```

```js
$('.js-sidebar').prettyScroll({ container: '.js-container' });
```

### Destroy

```js
const prettyScroll = new PrettyScroll('.js-sidebar');
prettyScroll.destroy();
```

## Development

`lib/`・`js/` はビルド成果物のため Git では管理せず、`npm publish` 時（`prepack`）に生成します。

```sh
npm ci
npm run dev        # ビルドの watch と examples/index.html の配信
npm test           # Lint + テスト（カバレッジ 100% 未満で失敗）
npm run build      # lib/ (CJS/ESM)・js/ (ブラウザ向け) を生成
```

### Release

```sh
npm run release:patch   # minor / major も同様
```

`v*.*.*` タグを push すると、GitHub Actions が npm の Trusted Publishing (OIDC) で公開します。
事前に npmjs.com 側で、このリポジトリの `publish.yml` を Trusted Publisher として登録してください。
