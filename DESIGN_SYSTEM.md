# Catpaw Mobile design system

## Current product weight policy

Regular text and the seven primary sidebar entries from **新任务** through **NoCode** use **400**. Headings, buttons, selected tabs, and Markdown strong text use **450** for emphasis. The token generator applies these demo weights from `demoWeightPolicy`. Installed fonts may approximate intermediate weights.

The light `page` role is **`#FCFCFC`** rather than the iOS `#F5F5F7` baseline, as requested for the whole demo surface. Every full-page surface reads `--cp-page`, so the sidebar, scheduled tasks, expert market, and run history all share this value. `surfaceRaised` stays `#FFFFFF`; surfaces that separate from the page now rely on their border or shadow rather than a value step.


## Source and baseline

The demo uses iOS 1.4.3 as its color authority, as explicitly requested. iOS also defines font weights; Android provides the verified type-size and component metric baseline; cross-platform differences remain explicit. These are reviewed repository snapshots, not a claim about the binary installed on a particular device.

| Source | Reviewed revision | Role |
| --- | --- | --- |
| `ssh://git@git.sankuai.com/ee/catpaw-android.git` | `master`, `e70461a37bddc90057b86db174f048bad3883784` (2026-12-07; includes release 1.4.3) | Type sizes, metrics, and component-role baseline |
| `ssh://git@git.sankuai.com/ee/catpaw-ios.git` | `release/1.4.3`, `c0ca9789fb3d90d2ef9901d59dbd093f7b4abf16` (2026-12-07) | Authoritative product palettes and font-weight roles; cross-platform mappings |

Android source locations:

- `CatPawNative/src/main/kotlin/com/meituan/catpaw/designsystem/CatPawTheme.kt`: semantic colors, type roles, geometry, theme mapping.
- `CatPawNative/src/main/kotlin/com/meituan/catpaw/app/AgentKitTheme.kt`: product-to-component semantic mapping, including chips and switch colors.
- `CatPawNative/src/main/kotlin/com/meituan/catpaw/agentkit/components/sidebar/Metrics.kt`: sidebar row and icon contracts.
- `CatPawNative/src/main/kotlin/com/meituan/catpaw/features/automations/Screen.kt`: automation card and pill geometry.
- `CatPawNative/src/main/kotlin/com/meituan/catpaw/agentkit/AgentKitTheme.kt`: shared motion contracts.
- `Packages/CatPawMarkdown/UI/src/main/kotlin/com/meituan/catpaw/markdown/ui/MarkdownTheme.kt`: chat text size and line spacing.

The corresponding iOS files and exact revisions are recorded in `design-system/native-tokens.json`. No native business logic or authentication code is imported into this demo.

## Token pipeline

1. `design-system/native-tokens.json` stores the authoritative iOS color data, Android metric data, explicit color-role mappings, and source revisions.
2. `design-system/roles.css` maps existing demo names to native semantic roles. Old `--ds-*` names are compatibility aliases, not an independent palette.
3. `npm run tokens:build` generates `design-tokens.css` from these two inputs.
4. `design-system/components.css` applies shared component contracts. Page styles own layout, not a second set of product colors.
5. `design-system/appearance.js` resolves the light/dark appearance preference without resetting drafts, tasks, or selected knowledge.

Do not hand-edit the generated `design-tokens.css`. Review the source revision and consumer mapping before updating token data, regenerate the CSS, and inspect both themes in the browser. The source snapshots are explicit; this demo does not silently fetch future upstream values.

## Semantic colors

Alpha values are retained as alpha colors. Do not flatten them into a gray hex value: the same fill must composite correctly on a page, card, or dark surface.

| Native role | Light | Dark |
| --- | --- | --- |
| `sidebar` | `#F5F5F7` | `#0F0F0F` |
| `page` | `#FCFCFC` | `#21201E` |
| `conversation` | `#FFFFFF` | `#181818` |
| `surfaceRaised` | `#FFFFFF` | `#2A2928` |
| `surfaceSunken` | `#F8F8FA` | `#262624` |
| `sheet` | `#FFFFFF` | `#1F1F1F` |
| `primary` | `#111111` at 94% | White at 94% |
| `secondary` | Black at 70% | White at 58% |
| `tertiary` | Black at 58% | White at 38% |
| `fill` | Black at 7% | White at 14% |
| `secondaryFill` | Black at 5% | White at 10% |
| `tertiaryFill` / context tags | Black at 4% | White at 7.5% |
| `quaternaryFill` / subtle overlays | Black at 3.5% | White at 6% |
| `divider` / `rowDivider` | Black at 8% | White at 8% |
| `switchTrack` | `#B7B7B7` | `#39393D` |
| `online` / enabled switch | `#50AF6A` | `#5CC87A` |
| `brightFill` / primary action | `#1C1C1C` | `#E6E6E6` |
| `onBrightFill` | White | Black |

Orange design annotations retain the user-requested `--demo-annotation-orange` role. They do not reuse the native warning text color, which is a darker contextual tone.

Product colors come from iOS `CatPawColorTokens.swift` and the `BrandForeground` color asset. `CatPawAppTheme.swift` supplies the consumer mapping: composer input uses `surfaceSunken`, its stroke uses `secondaryFill`, neutral chips use `tertiaryFill`, and list separators use `divider`. The web placeholder roles map to iOS `tertiary` rather than importing Android-specific placeholder literals. UIKit system materials remain a documented browser approximation.

## Typography and browser adaptation (current demo)

Native dp and sp values map to CSS pixels at the browser's default scale. Browser zoom and accessibility scaling remain available; the Android font-scale cap is not imposed on the browser. Phone-preview zoom scales all product geometry together; controls no longer counter-scale to stay 28px on a desktop monitor.

| Role | Size / line height | Weight |
| --- | --- | --- |
| Sidebar brand / `headlineMedium` | 25 / 30 | 450 |
| Page and picker title / `titleMedium` | 17 / 22 | 450 |
| Body, navigation / `bodyLarge` | 17 / 22 | 400 |
| Secondary body / `bodyMedium` | 15 / 20 | 400 |
| Supporting text / `bodySmall` | 13 / 18 | 400 |
| Primary button / `labelLarge` | 17 / 22 | 450 |
| Metadata / `labelMedium` | 12 / 16 | 400 |
| Chat Markdown body | 16 / 22 | 400 |

Scheduled-task cards use the reviewed, unscaled hierarchy: titles 17/22 at 450, descriptions 15/20 at 400, and metadata pills 14/19 at 400. The source snapshot retains Android's 0.85 scale for comparison; it is not applied to these cards. Existing editor labels retain their compact source mapping, and editable fields remain at least 16px.

## Shared component contracts

| Component | Contract |
| --- | --- |
| Icon button | 40px visible surface, 20px glyph, at least 44px hit area |
| Composer action | 36px visible surface, 19px glyph, 44px hit area |
| Primary button | 44px regular; 52px large; 36px compact |
| Standard switch | 51 × 31px, 27px thumb, 2px inset; enabled color is `online`, disabled color is iOS `switchTrack` |
| Sidebar entry | 44px row, 17px text, weight 400 |
| Sidebar project/history row | 40px; 20px icon; shared 8px gap |
| Segmented control | 32px height, 2px inset, capsule geometry |
| Automation card | 16px radius, 16px horizontal, 12px top, and 16px bottom padding |
| Automation pill | 32px height, 8px start / 12px end padding, 14px icon |
| Generic grouped card | 14px radius |
| Dialog / knowledge group | 16px radius |
| Bottom sheet | 24px top radius |
| Composer | 30px radius |

Component fills use semantic roles: pages use `page`, cards use `surfaceRaised`, sheets use `sheet`, neutral tags use `tertiaryFill`, and action foreground/background pairs use `brightFill` plus `onBrightFill`.

## iOS comparison and deliberate differences

Both sources agree on the main light surfaces, alpha-based fill hierarchy, primary/secondary text roles, 36px composer controls with 44px hit areas, 44px sidebar entries, and automation cards with 16px radii.

They are not identical:

- iOS dark conversation is `#181818`; Android uses `#21201E`. The demo follows iOS for color.
- iOS automation cards use the unscaled body/subheadline hierarchy. Android applies its explicit 0.85 text scale. The demo uses the user-reviewed unscaled card sizes, matching the iOS approach.
- Primary sidebar entries use weight 500 on iOS, 525 on Android, and 400 in the demo. Selected tabs and automation form labels also use iOS medium (500), replacing Android's 550 adjustment. Body text is regular (400); semibold titles remain 600.
- iOS 1.4.3 uses a dark off-switch track of `#39393D`; the reviewed Android AgentKit contract uses `deviceOffline` (`#B7B7B7`). The demo follows iOS for this color.
- UIKit system materials, dynamic type, and native spring physics cannot be represented as identical CSS primitives. The web retains its existing restrained transitions and honors reduced motion; source motion parameters are recorded as reference, not misrepresented as an exact browser spring implementation.

Do not combine these differences into a new averaged palette or typography scale. The current decision is iOS colors and font-weight roles, with Android type-size and metric contracts. Changing either authority requires an explicit decision and a new comparison pass.

## Product-reviewed prototype exceptions

These remain explicit and centralized in `design-system/roles.css`:

- Scheduled-task segmented tabs use a user-reviewed 40px height, overriding the native 32px segment height for this page only; other segmented controls retain the native metric.
- Attachment cards: 72px high, 14px labels, 14px top and 10px bottom padding.
- The three knowledge schemes and their immediate-save behavior, tag-removal rules, enterprise fallback, and return navigation remain unchanged.
- Knowledge rows remain 60px; picker panels retain a common 356px maximum initial height within the phone. The knowledge variant is a prototype-specific control, not a claimed native production component.
- Context tag text remains 14px, with the previously reviewed expert/document tag insets.
- Editable web form text stays at least 16px to avoid iOS Safari focus zoom, even where Android's compact input style would be smaller.
- The sidebar reveal width, phone preview shell, simulated system status assets, keyboard artwork, brand cover, and existing avatar identity colors are presentation/artwork decisions, not generic product surface tokens.
- No hover fills or press-state backgrounds are reintroduced where the user removed them.

## Appearance and verification

Open sidebar **设置** to choose **浅色 / 深色 / 跟随系统**. Light is the initial preference, and subsequent choices are saved locally. Changing appearance preserves input, selected context, and scheduled-task state. Screenshot capture instances always use light mode so the checked-in design sheets have a stable baseline.

After visible changes, inspect desktop and narrow layouts and exercise the affected controls. Regenerate the three nine-step image sets under `assets/design-review*` only when those captured knowledge flows are affected, and update their cache version. Verify token resolution and both appearance palettes. Shared HTML shell changes must remain synchronized between `index.html` and `interaction-requirements.html`.

## Conversation rendering

Conversation colors and geometry follow the iOS `release/1.4.3` chat package, recorded in `chatSource` in the token snapshot. User bubbles use a maximum width of 88%, 14px insets, and a 20px radius. Both user and assistant text use 16px/22px; Markdown blocks have 12px spacing and list items have 8px spacing. Assistant text has no bubble inset. The native Markdown baseline uses 700 for strong text and H1/H2, and 600 for lower headings; the current demo overrides all of these emphasis roles to 450. Reply controls use 24px boxes and 18px display icons from the exact SVG assets from the Figma design-system references. Reply-footer timestamps are omitted; scheduled-run dividers retain their timestamps.

Open `index.html?conversation=login` for the static login-page conversation fixture based on Figma node `5091:41664`. The fixture is illustrative demo content, not a live coding result. Native typography takes priority over the reference screenshot's text sizes. These roles apply at every supported viewport; no conversation-specific breakpoint is introduced.

## Scheduled-task component

Both HTML entry points use the same cards for **启用中** and **已暂停**. Card roles live in `design-system/roles.css` and component styles in `design-system/components.css`. Page layout and template-row styles live in `mobile-navigation.css`.

**模板** lists eleven templates. Each full-width button has 20px of vertical padding. A 44px icon well holds a centered 20px glyph, with a 12px gap before the text. Template-to-icon assignments follow the iOS release/1.4.3 mapping in `Features/Automations/AutomationModels.swift` at commit `1e978080`. The demo uses the corresponding `AgentKitIconGlyphs.generated.swift` outlines in their native 1024-unit canvas, flipped vertically from font to SVG coordinates. The title occupies one line and truncates with an ellipsis when needed. The description sits 8px below it and can wrap. A horizontal divider separates adjacent rows. Both the demo and the design-system example use the data and row markup in `scheduled-templates.js`. Selecting a row opens **新建定时任务** with the template’s name, prompt, workspace, repeat interval and time. Cancel returns focus to the originating row. Save adds the new task to **启用中**.

| Element | Role / value |
| --- | --- |
| Page | `page` surface; 16px horizontal gutter |
| Card | `--scheduled-card-fill` → `surfaceRaised`; 16px radius; 12px top, 16px bottom, and 16px horizontal padding; 10px between cards |
| Card title | `--scheduled-title-*` → 17px / 22px / 450 |
| Description | `--scheduled-description-*` → 15px / 20px / 400; tertiary text; 8px top gap and 14px bottom gap |
| Schedule / project pill | `--scheduled-pill-*` → 14px / 19px / 400; secondary text; 32px height; 8px start / 12px end padding; 14px icon; 4px icon gap |
| Pill fill | `--scheduled-pill-fill` → `secondaryFill`: black 5% in light, white 10% in dark |
| Tab track | `--scheduled-track-fill` → the same `secondaryFill`; 40px height; 2px inset |
| Selected tab | `surfaceRaised`; 450 text; selected state also expressed with `aria-selected` |

Do not reapply the Android 0.85 factor to card text. Do not flatten alpha fills: the tab track sits on the page surface, while pills sit on cards, so their final composited color can differ. Long descriptions wrap naturally, pill groups can wrap, and the task list scrolls vertically. No breakpoint reduces typography to fit all cards on screen.

Sample task copy is local prototype data, not connected automation state. Editing a task retains its project and repeat value; weekly schedules are supported by the demo editor.

## Conversation header material and library icons

The scrolled conversation header uses a browser approximation reviewed against the native screenshot: `--demo-chat-header-blur` = 6px, `--demo-chat-header-tint` = 22% of the conversation surface, and `--demo-chat-header-feather` = 36px. A gradient mask fades the material below the header. Its extent includes the status/safe area and header controls; transcript content scrolls behind it. At the top of the transcript, the header returns to its solid surface. The material does not intercept pointer events.

The NoCode icon comes from the native `AgentKitIcon.nocode` glyph (`tetris.ttf`, U+E18C), preserved as a vector in `assets/native/nocode.svg` and the shared HTML symbol. The sidebar toggle follows the native `SessionNavigationBar.sidebarButton` two-line construction (18px and 12px rounded lines, 2px thick, 5px clear gap). Use current foreground colors so the icons follow appearance changes. Do not substitute a navigation chevron for the sidebar toggle.

Scheduled-task schedule and project tags explicitly use regular 400 via `--scheduled-pill-weight`, overriding the general emphasis policy.

The scheduled-task status bar, title/actions, and category tabs remain fixed. Only `#scheduled-list` scrolls vertically; it hides its scrollbar in Firefox and WebKit/Blink while retaining touch, wheel, and keyboard scrolling. The list has `tabindex="0"` for keyboard access.

## Scheduled-task contextual menu

The task-card ellipsis opens an anchored iOS-style floating menu rather than a bottom sheet. Its ordered actions are **打开任务对话**, **立即运行**, **暂停 / 启用**, **编辑**, and destructive **删除**. An inset 1px divider separates **打开任务对话** from the task actions below. The 224px menu uses 28px corners, 8px inner padding, 40px rows, 17px/24px regular text, and 19px Figma outline icons. The translucent surface follows the active theme and does not dim the page. Position is clamped inside the phone viewport. Outside taps, Escape, list scrolling, and viewport changes dismiss it; keyboard arrows move among menu items, and Escape restores trigger focus. Run-now only simulates execution locally and creates no external automation. Card activation and the menu’s **编辑** action both open the task editor.

All scheduled-task card ellipsis controls use `--scheduled-menu-icon-size: 19px` for both the button font size and SVG dimensions, on active and paused task cards. Their 44px hit area is preserved. This component-specific override applies at every viewport width.

Scheduled-task descriptions justify full lines across the card content width, using inter-character spacing where supported for Chinese text. The final line remains start-aligned. Titles and metadata pills retain their existing alignment. This applies to active and paused cards at every viewport width.

## Scheduled-task full-page editor

Selecting an active or paused task card opens **编辑定时任务** with that task’s saved values. The card menu’s **编辑** action opens the same form. The page preserves the system status area, fixed back/title navigation, and fixed Cancel/Save actions. Only the fields scroll, without a visible scrollbar. Fields include a 100-character task name with live count, workspace, model, prompt, optional Skill/expert, repeat, and time. Inputs use 16px regular text to avoid Safari focus zoom; field labels use 15px/20px at 450. Controls use 14px corners and a 44px minimum height; the prompt starts at 112px high. Section gaps are 20px. Selectors use keyboard-accessible listboxes. Cancel/back discards the draft; Save validates required content, updates all fields, preserves active/paused state, and returns to the matching tab. All data remains local demo state.

Scheduled-task tags use `--scheduled-pill-start-padding: 8px` and `--scheduled-pill-end-padding: 12px`. Their 14px icon and 19px text line box are vertically centered in the 32px pill with `align-items: center`. This applies to every schedule and project tag in active and paused cards at all viewport widths. Composer context tags retain their separately reviewed insets. The native snapshot keeps its original 10px metric for source traceability.

## Scheduled-task conversations

In sidebar history, scheduled conversations show the task or renamed conversation title with the outline alarm clock from Figma component **图标/时间/闹钟** (`172:18446`) at the trailing edge. The 18px icon uses the same secondary color as the project action above it. Both icons are centered in the same 20px column. Long titles fade over the 32px before the icon column. The full title remains searchable and available to screen readers. The whole row opens the conversation.

Choosing **打开任务对话** in the card menu opens the latest execution. Clicking the card or activating it with Enter or Space opens the editor. Each execution shows one saved prompt and one reply under its Shanghai-local timestamp. The sidebar has one entry per task. **AI 产品早报** includes seven sample weekday executions. Other demo tasks include three. **立即运行** adds an execution to the task’s history. Selecting an entry in **运行记录** displays that execution’s prompt and reply. Sending a follow-up starts a regular chat. The header back control returns to the originating task tab and list position. Editing remains in the three-dot menu. Templates continue to open a new-task draft. No live scheduling or external information retrieval is performed.

## HTML reference

Open `design-system.html` for browsable colors, current typography, spacing, radii, controls, native icons, scheduled-task cards, conversation material, and source decisions. Light/dark preview is local to the reference page. Color swatches copy CSS token references. `npm run tokens:build` also regenerates `design-system/catalog-data.js`; do not edit that catalog by hand. The page uses shared product component styles and does not include the desktop phone-preview zoom. Demonstration actions are local examples, not live operations.

The home header and expanded sidebar use the same native two-line sidebar-toggle icon; the home state no longer uses the split-panel outline. Task-conversation back navigation retains its back chevron.

The conversation user-bubble-to-reply gap is 24px via `--demo-chat-user-reply-gap`, overriding the native 8px message gap only after user bubbles. Scheduled execution dividers show the timestamp alone; execution-status badges are omitted. The HTML reference uses the same spacing token.


The main design demo defaults to knowledge Scheme 3: enterprise toggle, a document list shown only when enabled, per-document action icons, immediate return after adding an individual document, separate removable document tags, and enterprise-tag fallback. The interaction review retains all three explicitly selected schemes; capture URLs retain their existing default for gallery compatibility.

## Reply-action asset authority

Reply actions now use the exact assets from Figma `wojWSXcThx3qAUL2NX6VSa`: copy `172:21606`, thumbs up `172:19845`, and thumbs down `172:19854`. Original 24×24 SVG files (outline and filled variants) are stored unchanged under `assets/figma/reply-*.svg` and rendered as images at the user-reviewed 18px display size via `--reply-action-icon-size`. The 24px wrapper and existing interaction targets remain; no external masks or inline path reconstructions are used. Like/dislike selection switches to the corresponding filled asset, stays mutually exclusive, and persists in the conversation. All three actions use the same 0.6 opacity in both outline and filled states. Dark appearance applies the same inversion to all three. Reply-footer timestamps remain omitted. The HTML reference includes the same live assets and states. The recorded native 16px glyph metric is source history, not the active icon asset size.

All user-message bubbles use 14px padding on every edge via `--chat-user-padding`, including normal conversations, scheduled execution turns, and the HTML reference. The native snapshot retains its original 12px value for traceability; the reviewed component role overrides it at all viewport sizes.

Reply icons render at 18px via `--reply-action-icon-size`. Their 24px control boxes have a 12px layout gap via `--reply-action-gap`, increased from the native 6px. The expanded pointer targets remain separate. All three retain the same tone and opacity in both themes.

The task contextual menu has the review tooltip **保持ios/安卓原生**, shown through the browser-native `title` attribute on hover. The HTML reference includes the same annotation.

Scheduled-task tab labels use `--scheduled-tab-idle-text` (tertiary at 80% opacity) when unselected and `--scheduled-tab-selected-text` (primary) when selected. The shared rule applies to the demo and HTML reference in both themes.

Task-card ellipsis controls use a 24×24px box, retaining the 19px glyph and 44px interaction target. Reducing the right-aligned box from 30px moves its center 3px right; a further 1px end offset makes the reviewed visible shift 4px in total. The sidebar project-row new-chat action uses the **编辑** glyph from the scheduled-task menu (`assets/figma/task-menu/edit.svg`). Its 20px box aligns with the new-folder action above and uses the same secondary foreground.

When the sidebar is open, the entire shifted conversation panel, including its status and outer composer areas, uses `--cp-conversation` (white in light mode). The phone backdrop outside the shifted panel’s rounded corners uses `--navigation-surface`, matching the sidebar. The closed-drawer appearance is unchanged.

Supporting descriptions in scheduled-task cards use `--scheduled-description-color` mapped to `tertiary`, one level lighter than secondary text. This applies to active and paused tasks in the demo and the HTML reference. Titles and metadata retain their existing colors.

Task-menu rows use 12px start padding (reduced from 16px), with 16px end padding. The panel itself retains 8px inner padding and its existing translucent background. This shared rule also applies to the HTML reference.

Scheduled-task metadata rows shift 2px toward the left via `--scheduled-tags-offset-x: -2px`. Card titles, descriptions, tag typography, and tag padding retain their existing values. This shared optical offset applies to all task cards and the HTML reference.

Task-tag icons have a -1px vertical optical correction through `--scheduled-tag-icon-offset-y`, aligning their visible outlines with the adjacent text. The tag container and text line remain vertically centered; only the icon moves.

Conversation new-chat and more actions share a single iOS-style glass capsule. Both remain independent 40px controls with no internal gap or separate backgrounds, borders, or shadows. The group owns the shared capsule shape, material, and outline. On the home screen, where new-chat is hidden, the same group collapses to one control. The HTML reference includes the paired state; the browser surface is an approximation of the native system material.

The task action menu order is Open task conversation → Run now → Pause/Resume → Edit → Delete. Open task conversation opens the latest execution. In the paused state, Resume replaces Pause. The HTML reference uses the same order and labels.

## Conversation overflow menu

The header overflow action opens an anchored native-style menu using the task-menu material, 224px width, 28px radius, 40px rows, 19px leading icons, and regular 17px labels. The order is 置顶, 重命名, 文件, 详情, 删除; destructive text and its icon share the destructive role. Scheduled-task conversations prepend **运行记录**, followed by the same inset 1px divider used in the task-card menu. That entry lists executions newest first. Selecting a row opens its one-turn conversation. Renaming changes the conversation label without changing the scheduled task definition; deleting a conversation preserves the task. Normal conversations omit the run-history entry. Escape restores focus, arrow keys navigate rows, and outside taps dismiss the menu.

The icon beside **运行记录** uses the outline variant of the CatPaw design-system component **图标/时间/历史** (Figma node `172:18396`). The conversation menu and stacked submenu header share `assets/figma/run-history.svg`, displayed at 19 × 19px from its original 24px artboard.

In **1 · 底部弹层**, each row shows the timestamp in body-large type (17px/22px), inset 2px from the row’s leading edge. The row for the displayed execution has `aria-current="true"` and a trailing **当前** label in body-medium text using `--cp-disabled-navigation-foreground`. Other rows have a tertiary chevron at 65% opacity. The sheet uses the shared 16px horizontal padding and a 12px gap between the title and the list at all preview sizes. The list scrolls beneath the fixed title with its native scrollbar hidden.

In both demos, the sheet is 45% of the phone screen height. It floats 8px from the left, right, and bottom edges, with larger safe-area insets taking precedence on devices that need them. It uses the 36px floating-sheet corner radius, a translucent blurred surface, and a solid surface when reduced transparency is enabled.

While this sheet is open, the interactive review shows its height as a percentage of the rendered phone screen. At viewport widths of 720px and above, a bracket to the left spans the sheet height and clears the same bottom inset. At narrower widths the percentage appears beside the variant controls.

In **2 · 独立页面**, the list has 20px horizontal insets. Each row has 18px top and bottom padding, a 4px gap between its timestamp and subtitle, and a tertiary chevron at 65% opacity. The timestamp uses body-large type (17px/22px). The subtitle uses body-medium type (15px/20px) with the tertiary foreground in light mode and an equal blend of secondary and tertiary in dark mode. It lists the first two topics from that execution after **本次重点：**. Runs without topic labels use their saved summary.

The task list, task editor, conversation, and standalone run history share 16px header side insets and 40px controls. Headers start 12px below the safe area, with a 44px simulated status area in the desktop preview. The ellipsis uses the same capsule material around a single action. The page title stays centered between the controls.

The trailing ellipsis opens the current task’s menu with **立即运行**, **暂停** (or **启用** for a paused task), **编辑**, and **删除**, in that order. Running adds the new execution at the top of the list. Closing the editor returns to the history page. Deleting the task returns to the task list and leaves its past conversation available for review.

In the scheduled-task review, **3 · 叠层面板** reproduces an iOS-style nested menu in HTML. The parent menu begins with **运行记录**. Opening it anchors a second rounded surface over the trigger row and mutes the visible parent. The foreground header has a downward chevron and a divider. Each menu item shows the execution timestamp and opens that execution’s prompt and reply. Tapping the foreground header or pressing Escape or Left returns focus to **运行记录** in the parent menu.

**立即运行** uses the outline play triangle from Figma component **图标/影音/播放** (`172:3880`). **启用** uses the circled play icon (`959:10`). The remaining menu icons come from the same CatPaw Design System file (`wojWSXcThx3qAUL2NX6VSa`), with conversation at `959:29`, pause at `959:18`, edit at `959:88`, and delete at `959:44`. The menu displays the SVGs in `assets/figma/task-menu/` at 19 × 19 CSS pixels.
