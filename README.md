# Catpaw Mobile

A buildless mobile design prototype using HTML, CSS, and JavaScript. Product UI copy remains in Chinese.

## Separate presentation pages

- `index.html`: the general **设计 Demo**, with the mobile conversation UI and its working controls.
- `interaction-requirements.html`: the **交互任务** index, following the desktop task-list presentation. Search the list to open a task prototype.
- `interaction-requirements.html?task=knowledge&knowledge-mode=icons`: the knowledge task, initially showing **方案三**.
- `upload-queue.html`: interactive review of mixed WeCom and local uploads. Both rings share the same size and stroke. Use **模拟等待 30 秒** to see the message for a delayed WeCom result.
- Add `&view=design` to open the task's flat design sheets directly.

The task detail retains **交互演示 / 设计稿**, all three schemes, nine step images per scheme, image enlargement, and interaction annotations. The orange note beneath step 04 reads **标注：高度和上一级面板一致。** The general demo does not show task-specific scheme controls or annotations.

The top navigation links the two pages. Previously shared `index.html?knowledge-mode=…` and `index.html?view=design` links redirect to the corresponding task detail while preserving their parameters.

## Preview

Open either HTML file directly, or start a static server:

```sh
python3 -m http.server 5173
```

Then visit `http://localhost:5173/`. Desktop previews show a scaled 390 × 844 phone; mobile layouts use the available viewport and safe-area insets.

For live phone preview:

```sh
npm install
npm run preview
```

Open `http://127.0.0.1:5174/__preview/`, select either HTML page, and scan the QR code on a phone connected to the same network. You can also launch `手机预览.command`. Saving files refreshes connected previews; form input and clicks are not synchronized across devices. Keep the computer and server running.

## Knowledge interaction task

The scheme buttons beside each description switch the task version without losing the selected presentation view:

- **方案一**: omit `knowledge-mode`. Enable enterprise knowledge before adjusting the checkboxes. Disabling pauses use and preserves the selected documents; enabling restores them.
- **方案二**: use `knowledge-mode=independent`. Select documents independently or use the **全选** checkbox. Deselecting any document restores the top checkbox to its outlined, unchecked state.
- **方案三**: use `knowledge-mode=icons`. Disabling enterprise knowledge hides the list. Enabling uses all documents and keeps the panel open. Specifying a document returns to the home screen; further individually added documents accumulate without duplicates. Each document gets a named tag with its own remove button. Removing the last individually specified document restores **企业知识** if the enterprise switch is still enabled. The enterprise tag has no count or remove button.

Click knowledge tags to reopen the picker. Expert and knowledge tags share neutral colors and sit above the input text. Expert tags use round avatars. Empty input collapses when clicking outside while preserving context tags. Picker panels have a back control when entered through the add panel; dismiss them through the backdrop or Escape. Selection changes take effect immediately.

Attachment cards are 72px high with 14px labels and padding of 14px at the top and 10px at the bottom.

## Implementation and maintenance

Both HTML entry points load the shared application modules (`app.js`, `knowledge-picker.js`, and `demo-keyboard.js`). Their phone markup is equivalent; keep it synchronized when changing the shared app shell. `presentation-pages.js` owns page navigation, the task index, and legacy URL redirects. `design-review.js` runs only in a knowledge task detail and owns scheme switching and the flat gallery.

`design-system/native-tokens.json` records the authoritative iOS 1.4.3 colors and font weights, plus the Android metric/type-size snapshot. Run `npm run tokens:build` to generate `design-tokens.css`; do not edit that generated file directly. `design-system/roles.css` owns compatibility aliases and deliberate prototype exceptions; `design-system/components.css` applies the shared component contracts. See `DESIGN_SYSTEM.md` for exact revisions, platform differences, and maintenance rules.

Use sidebar **设置** to select **浅色 / 深色 / 跟随系统**. Appearance changes preserve demo state. Design-sheet capture uses the stable light theme.

Saved 2× PNG snapshots (780 × 1688) are stored in:

- `assets/design-review/` — 方案一
- `assets/design-review-independent/` — 方案二
- `assets/design-review-icons/` — 方案三

Regenerate task images after visible prototype changes. HTTP previews support **重新生成** in an isolated `index.html?design-capture=1` instance; local-file previews use **重新加载** to reload saved assets. Update image cache versions when replacing snapshots. Page navigation changes alone do not require new phone snapshots.

The demo uses local sample knowledge data and simulated AI replies. It does not connect to a real AI or upload service. Browser speech recognition requires browser support and microphone permission. Desktop previews include a simulated iOS keyboard; phones use the native keyboard.

Third-party licenses are bundled with `vendor/ios-kit/` and `vendor/html-to-image/`. The task-index cover reuses the local Catpaw Desktop emerald-valley artwork.

Git remote: `git@github.com:tianyiliu1905/catpaw-mobile.git`.

## Sidebar and scheduled-task screens

The expanded sidebar and **定时任务** page follow the supplied 1320 × 2868 screenshots, interpreted as a 440 × 956 CSS-pixel reference canvas. `mobile-navigation.css` preserves the reference structure and 73% sidebar reveal. Product colors, typography, row dimensions, and controls now use native design tokens rather than scaling screenshot measurements. The page background is the iOS `page` role, set to `#fcfcfc` in light mode for the whole demo surface.

Open the left navigation and choose **定时任务** to view the full page. The **启用中 / 已暂停 / 模板** tabs support pointer and keyboard navigation. Task menus support pause, resume, edit, and delete. The plus button opens a blank task editor. Under **模板**, select any of the eleven icon-and-description rows to open a prefilled task. Cancel returns to the selected row. Save adds the task to **启用中**. These are local prototype interactions held in page memory; they do not register actual scheduled jobs. The back button restores the sidebar. Search filters the sidebar conversation history. In **设计 Demo** and the scheduled-task showcase, **默认项目** includes **AI 产品早报** and a long-titled conversation for **检查今天的设计待办**. Each opens its scheduled conversation, also available through **打开任务对话** in the task card’s menu.

The two HTML entry points share `mobile-navigation.js` and `mobile-navigation.css`. Keep their sidebar markup and icon symbols synchronized when updating the shell.

The browsable design reference is `design-system.html`, also linked as **设计系统** in the shared top navigation. It uses generated `design-system/catalog-data.js` from `npm run tokens:build` alongside the same CSS tokens and scheduled-task component styles as the demo.

The interaction-task index includes **定时任务入口调整** at `interaction-requirements.html?task=scheduled`, documenting the before/after navigation change alongside the live task prototype. Activating an enabled or paused task card opens its editor. Choosing **打开任务对话** from its ellipsis menu opens the latest run with its prompt and reply. Select **运行记录** in the conversation menu to open another run. The task card’s ellipsis menu includes **编辑**.

The scheduled-task review defaults to a numbered design gallery (`?task=scheduled&view=design`), matching the knowledge-task presentation. It includes four captured states under `assets/design-review-scheduled/`, full-image inspection, before/after captions, and an interactive-preview tab.

## Expert Team conversation

Open **交互任务 → 专家团适配** (`interaction-requirements.html?task=expert-team`) to start the Sanlitun recruitment example. In **设计 Demo**, open **默认项目 → 专家团评估三里屯商圈** in the sidebar. The example uses the desktop sample request, portraits, findings, and points. Each page keeps its own conversation in memory.

The recruitment sheet offers **商圈选址专家团**, **市场调研专家团**, and **经营分析专家**. Tapping a recommendation starts work immediately. **跳过，直接分析** or a 20-second countdown continues with the main conversation. Dismissing the sheet keeps the choice pending and the chat can reopen it. The work record links to member conversations and delegated tasks. The completed reply opens a mobile report with the full Markdown source and a points sheet for the round. Follow-up turns keep the selected team or expert.
