# 词间 · 英语单词学习 MVP

基于 Astro 的单页英语词汇练习应用。首页展示今日学习概况；学习页提供单词释义、例句、英美音标、音节与重音辅助，以及听音选词、看词回忆释义和拼写填空练习。答错的词会进入错词复习，学习和练习情况保存在当前浏览器的 `localStorage` 中。

词库目前只有 10 个明确标注的精选示例词，不是完整词典。示例卡片中的音标、释义、例句和音节拆分是本地学习材料；音节和重音仅作辅助，发音以可播放的标准音频为依据。点击播放时，应用按需查询 [Free Dictionary API](https://dictionaryapi.dev/) 获取音频链接。该服务或网络不可用时，页面会显示明确的错误状态，不会用浏览器合成语音冒充标准音频。

## 本地运行

在 `app/client` 目录执行：

```sh
npm install
npm run dev
```

应用默认在 `http://localhost:4321` 启动。首页、词卡和练习不依赖后端 API。

## 构建和测试

```sh
npm run build
npm run test:e2e
```

首次运行端到端测试前，先安装项目已有的 Python 测试服务依赖和 Playwright Chromium：

```sh
py -m pip install -r ../server/requirements.txt
npx playwright install chromium
```

端到端测试会启动本地 Flask 测试服务和 Astro 开发服务器。
