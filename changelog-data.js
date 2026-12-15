// Add one release object per version. Dates use YYYY-MM-DD; text pairs are [Chinese, English].
// Sections are data-driven: Added, Improved, Fixed, Removed, and Notes can be included as needed.
// The UI sorts versions and derives section counts automatically.
export const releaseNotes=[
  {
    "version": "1.2.1",
    "date": "2026-12-15",
    "summary": [
      "复习任务可一键勾选，子页面统一使用顶部导航，返回列表时可从原位置继续浏览。",
      "Check off reviews, use a consistent top bar across subpages, and return to your previous scroll position."
    ],
    "sections": [
      {
        "title": [
          "新增",
          "Added"
        ],
        "items": [
          [
            "「今日复习」支持点击标题前的圆圈标记完成。完成后，圆圈填充主题色并显示对勾，标题加上删除线；当天再次点击即可撤销。",
            "Tap the circle next to a title in Today’s reviews to mark it complete. The circle fills with the theme color, a checkmark appears, and the title is crossed out. Tap again on the same day to undo."
          ],
          [
            "支持记住页面的滚动位置。从详情页返回列表，或在当前页面勾选复习任务、切换周统计图模式时，可从原位置继续浏览。",
            "Pick up where you left off when returning to a list from a details page. The app also keeps your scroll position when you check off a review or switch weekly chart modes."
          ]
        ]
      },
      {
        "title": [
          "优化",
          "Improved"
        ],
        "items": [
          [
            "一级页面保留「知时」品牌标识和头像。复习规划、最近删除、关于知时、版本详情等子页面统一使用左侧返回图标、居中标题和右侧操作区。",
            "Main tabs keep the ZHI SHI name and avatar. Pages such as Review planner, Recently deleted, About ZHI SHI, and Release details now share a back arrow on the left, a centered title, and page actions on the right."
          ],
          [
            "顶部和底部导航栏保持固定，仅中间内容区域滚动。导航栏、弹窗和底部提示适配 Android 安全区域及深色主题。",
            "The top and bottom bars stay in place while the content between them scrolls. Navigation bars, dialogs, and bottom notices now account for Android safe areas and support dark mode."
          ],
          [
            "「分类管理」和「已归档分类」由弹窗改为独立页面。点击分类管理右上角的「＋」即可新增分类。",
            "Category management and Archived categories now open as separate pages instead of dialogs. Tap the plus sign in the upper-right corner of Category management to add a category."
          ],
          [
            "将复习规划的「管理」和复习详情的「编辑」移至右上角。复习列表中的长标题以省略号显示，点击可查看完整标题。",
            "Find Manage in the upper-right corner of Review planner and Edit in the same spot on Review details. Long titles in review lists are shortened with an ellipsis. Tap a title to read it in full."
          ]
        ]
      },
      {
        "title": [
          "修复",
          "Fixed"
        ],
        "items": [
          [
            "修复英文模式下「Review planner」标题和「Manage」按钮在窄屏上容易换行的问题。",
            "Keep the Review planner heading and Manage button on one line on narrow screens in English."
          ],
          [
            "修复复习内容名称过长时，内容管理页面的搜索框和筛选栏超出屏幕的问题。",
            "Prevent long review titles from pushing the search box and filters beyond the screen on the Manage materials page."
          ]
        ]
      },
      {
        "title": [
          "移除",
          "Removed"
        ],
        "items": [
          [
            "移除子页面顶部的品牌栏，以及正文中重复的页面标题和文字返回按钮。",
            "Remove the brand header from subpages, along with duplicate page titles and text-based back buttons in the content area."
          ]
        ]
      },
      {
        "title": [
          "说明",
          "Notes"
        ],
        "items": [
          [
            "本次更新不改变复习排期规则、本地数据存储方式及备份格式。",
            "Review scheduling rules, local data storage, and the backup format are unchanged."
          ]
        ]
      }
    ]
  },
  {
    "version": "1.2.0",
    "date": "2026-12-08",
    "summary": [
      "新增间隔复习规划，可点选周统计图查看分类用时，并在热力图中查看最长学习日。",
      "Plan spaced reviews, tap weekly chart segments for category totals, and spot your longest study days on the heatmap."
    ],
    "sections": [
      {
        "title": [
          "新增",
          "Added"
        ],
        "items": [
          [
            "在「更多 → 复习」中创建复习计划，可填写内容类型、名称、首次学习日期、原文链接和备注。默认在首次学习后的第 1、3、7、14、30 天复习，也可自定义间隔，保存前可预览全部日期。",
            "Create review plans under More → Review. Enter a material type, title, and first study date, with an optional source link and notes. Reviews default to 1, 3, 7, 14, and 30 days after the first study date. You can also set custom intervals and preview every date before saving."
          ],
          [
            "查看今日复习进度及明日任务。逾期任务优先显示，完成后按实际完成日期顺延后续安排；当天可撤销完成操作，恢复原排期。",
            "Track today’s review progress and preview tomorrow’s tasks. Overdue reviews appear first. Completing one shifts the remaining dates to preserve the planned intervals. Undo a completion on the same day to restore the previous schedule."
          ],
          [
            "复习日历从周一开始，可显示本周起的 1–4 周。点击日期可查看当天任务，应用会记住上次选择的周数。",
            "Browse one to four weeks in the review calendar, starting on Monday of the current week. Select a date to see its tasks. The calendar remembers the number of weeks you chose."
          ],
          [
            "支持按名称搜索复习内容、按类型或计划状态筛选，查看复习历史、编辑内容、提前结束计划或删除内容。",
            "Search materials by title, filter by type or plan status, view review history, edit materials, end a plan early, or delete a material."
          ]
        ]
      },
      {
        "title": [
          "优化",
          "Improved"
        ],
        "items": [
          [
            "底部导航「我的」调整为「更多」，原个人资料和设置仍可从此处访问。",
            "Rename the Me tab to More, where you can still find your profile and settings."
          ],
          [
            "在「一周节奏」的分类模式中，点选柱状图色块即可查看该分类当天的累计用时。选中色块带细描边，柱顶仅显示时长；再次点选或点击图表空白处即可恢复当天总时长。",
            "In the Weekly Rhythm chart’s Categories mode, tap a colored segment to see the time spent on that category that day. A thin outline marks the selected segment, and the duration appears above the bar. Tap the segment again or tap empty chart space to restore the daily total."
          ],
          [
            "近 13 周学习活跃度热力图用主题色边框标记累计学习时长最长的日期，保留原有热力填色。并列最长的日期均会标记。",
            "Highlight the longest study day in the 13-week activity heatmap with a theme-colored border while preserving its heatmap fill. All days tied for the highest total are highlighted."
          ]
        ]
      },
      {
        "title": [
          "说明",
          "Notes"
        ],
        "items": [
          [
            "复习计划、完成历史和日历偏好单独保存在本机。现有 JSON 备份不包含这些复习数据。",
            "Review plans, completion history, and calendar preferences are stored separately on this device. Existing JSON backups do not include review data."
          ]
        ]
      }
    ]
  },
  {
    "version": "1.1.2",
    "date": "2026-12-01",
    "summary": [
      "新增经典深色、误删恢复与分类周统计，优化记录交互及应用内弹窗。",
      "Add Classic Dark, deleted record recovery, and category-based weekly charts; refine record interactions and dialogs."
    ],
    "sections": [
      {
        "title": [
          "新增",
          "Added"
        ],
        "items": [
          [
            "新增“经典深色”主题，采用深灰黑背景与低饱和森林绿强调色。",
            "Add the Classic Dark theme with charcoal backgrounds and muted forest-green accents."
          ],
          [
            "新增“最近删除”，学习记录删除后在本机保留 7 天，支持恢复和永久删除。",
            "Add Recently Deleted, keeping deleted study records on the device for seven days with options to restore or permanently delete them."
          ],
          [
            "开始页面新增“普通专注 / 限时练习”模式选择器，支持中英文显示。",
            "Add a Focus / Timed Practice mode selector to the Start page, with Chinese and English labels."
          ],
          [
            "周统计图支持按分类颜色堆叠显示，保留每天的总时长。",
            "Add category-colored stacked bars to the weekly chart while retaining daily total durations."
          ],
          [
            "周统计图新增“总计 / 分类”切换及紧凑的单行颜色图例，支持横向滚动。",
            "Add a Total / Categories toggle and a compact, horizontally scrollable single-row legend to the weekly chart."
          ]
        ]
      },
      {
        "title": [
          "优化",
          "Improved"
        ],
        "items": [
          [
            "记录页长按后突出当前记录，其他记录轻微模糊、变淡；双击其他区域可退出操作状态。",
            "Highlight the selected record on long press while slightly blurring and dimming other records. Double-tap outside the selected record to dismiss its actions."
          ],
          [
            "支持长按切换操作记录，搜索、切换页面或打开操作窗口时自动清除模糊状态。",
            "Switch the selected record with another long press, and clear the blur when searching, navigating, or opening a record action dialog."
          ],
          [
            "长按操作提示采用半透明毛玻璃效果，适配浅色与深色主题。",
            "Give the long-press hint a translucent frosted-glass effect that adapts to light and dark themes."
          ],
          [
            "手机端记录页长按展开的按钮保持在记录右侧同一行，不再显示在下方。",
            "Keep long-press action buttons inline on the right of record cards on mobile instead of placing them below."
          ],
          [
            "开始专注时，将“未分类”选项调整至分类列表末尾。",
            "Move Uncategorized to the end of the category list when starting a focus session."
          ],
          [
            "系统确认框和提示框统一替换为应用内弹窗，成功提示改为自动消失的轻提示。",
            "Replace system confirmation and alert dialogs with in-app dialogs, and use automatically dismissing toast notifications for success messages."
          ],
          [
            "导入备份改用“合并导入 / 覆盖导入”按钮选择，不再要求输入数字。",
            "Replace numeric input for backup import modes with Merge / Replace buttons."
          ],
          [
            "完善弹窗的键盘操作、焦点管理和多层弹窗处理。",
            "Improve keyboard navigation, focus management, and nested dialog handling."
          ],
          [
            "深色主题适配页面、表单、弹窗、导航和图表，分类自定义颜色保持不变。",
            "Adapt pages, forms, dialogs, navigation, and charts to the dark theme while preserving custom category colors."
          ],
          [
            "周统计图例仅展示当前统计范围内有记录的分类，已归档分类保留原色，未分类使用灰色。",
            "Show only categories with records in the current weekly chart range. Archived categories retain their colors, and Uncategorized uses gray."
          ]
        ]
      },
      {
        "title": [
          "修复",
          "Fixed"
        ],
        "items": [
          [
            "修正记录长按交互中的点击处理，避免长按结束或滑动后误触记录操作。",
            "Fix click handling after a long press or drag to prevent accidental record actions."
          ],
          [
            "避免删除、恢复、永久删除及导入操作在本地保存失败时仍更新内存状态。",
            "Prevent deletion, restoration, permanent deletion, and import operations from updating in-memory data when local storage writes fail."
          ],
          [
            "处理记录恢复时的重复数据和 ID 冲突，避免重复恢复或记录标识冲突。",
            "Handle duplicate records and ID conflicts during restoration to avoid duplicate entries or conflicting identifiers."
          ],
          [
            "修正记录操作按钮的键盘响应，避免按下回车或空格时误打开记录详情。",
            "Fix keyboard handling on record action buttons so Enter or Space does not accidentally open record details."
          ]
        ]
      },
      {
        "title": [
          "移除",
          "Removed"
        ],
        "items": [
          [
            "移除已替换场景中的系统默认确认框、提示框及导入方式输入框，改用应用内交互。",
            "Remove system confirmation dialogs, alerts, and the import mode input prompt from the updated flows in favor of in-app interactions."
          ],
          [
            "导出备份不包含最近删除中的记录及其删除时间等信息。",
            "Exclude Recently Deleted records and their deletion metadata from exported backups."
          ]
        ]
      },
      {
        "title": [
          "说明",
          "Notes"
        ],
        "items": [
          [
            "“限时练习”目前仅提供模式入口和占位说明，尚未实现练习配置及计时功能。",
            "Timed Practice currently provides only a mode entry and placeholder. Practice settings and timing are not implemented yet."
          ],
          [
            "最近删除仅保存在本机，不参与统计；恢复后重新参与统计和导出。",
            "Recently Deleted records are stored only on the device and excluded from statistics. Restored records are included in statistics and exports again."
          ],
          [
            "最近删除中的记录到期后，在下次启动或页面渲染时清理。",
            "Expired records are cleared on the next app startup or page render."
          ],
          [
            "恢复记录时，原分类已删除则改为“未分类”，已归档分类仍保留关联。",
            "Restoring a record whose category was deleted assigns it to Uncategorized. Archived category associations are preserved."
          ],
          [
            "合并导入会清理重复的回收站条目；覆盖导入会提示并清空本机最近删除。",
            "Merging a backup removes matching entries from Recently Deleted. Replacing data prompts for confirmation and clears Recently Deleted on the device."
          ],
          [
            "保持旧版备份兼容，删除前导出的旧备份仍可能包含已删除记录。",
            "Older backups remain compatible. Backups exported before a record was deleted may still contain that record."
          ],
          [
            "文件选择器、系统分享面板和浏览器安装提示保持原有系统界面。",
            "File pickers, system share sheets, and browser installation prompts continue to use their native interfaces."
          ]
        ]
      }
    ]
  },
  {
    "version": "1.1.1",
    "date": "2026-10-15",
    "summary": [
      "优化移动端布局与统计配色，修复备份导出误报。",
      "Improve mobile layouts and chart colors, and fix false backup export errors."
    ],
    "sections": [
      {
        "title": [
          "新增",
          "Added"
        ],
        "items": []
      },
      {
        "title": [
          "优化",
          "Improved"
        ],
        "items": [
          [
            "调亮每周统计柱状图配色，并随主题切换对应颜色，提升图表的清晰度与视觉体验。",
            "Brighten the weekly bar chart with theme-matched colors for improved clarity and visual appeal."
          ],
          [
            "优化专注卡片布局，状态文字显示在左上方，操作按钮在右下方横向排列，统一按钮尺寸与文字居中。",
            "Refine the focus card layout with status text at the top left and horizontally aligned action buttons at the bottom right, using consistent button sizes and centered labels."
          ],
          [
            "优化今日进度圆环的窄屏适配，避免被文字挤压变形，保持正圆显示。",
            "Improve the daily progress ring on narrow screens so nearby text cannot compress it into an oval."
          ]
        ]
      },
      {
        "title": [
          "修复",
          "Fixed"
        ],
        "items": [
          [
            "修复手机端英文科目名称过长导致卡片布局偏移的问题。",
            "Fix mobile card layout shifts caused by long English category names."
          ],
          [
            "修复历史记录长按展开后，含长英文或英文括号的标题导致卡片超出页面的问题，操作按钮在手机端改为独立一行显示。",
            "Fix record cards overflowing the screen after a long press when titles contain long English text or parentheses; action buttons now appear on a separate row on mobile."
          ],
          [
            "修复部分 Android 文件管理器保存备份后仍提示“导出失败”的问题，区分分享取消状态与实际导出错误。",
            "Fix false \"Export failed\" alerts after saving backups with some Android file managers by distinguishing canceled shares from actual export errors."
          ]
        ]
      },
      {
        "title": [
          "移除内容",
          "Removed"
        ],
        "items": []
      }
    ]
  },
  {
    "version": "1.1.0",
    "date": "2026-10-13",
    "summary": [
      "分类管理与专注体验更新。",
      "Category management and focus experience update."
    ],
    "sections": [
      {
        "title": [
          "新增",
          "Added"
        ],
        "items": [
          [
            "专注支持暂停与继续，暂停时间不计入学习时长。",
            "Pause and resume focus sessions. Paused time is excluded from study duration."
          ],
          [
            "支持编辑记录的标题、分类、日期、开始时间、时长和笔记。",
            "Edit a record’s title, category, date, start time, duration, and notes."
          ],
          [
            "新增分类管理，支持自定义名称、英文名称和颜色。",
            "Manage categories with custom names, optional English names, and colors."
          ],
          [
            "提供 10 种分类预设颜色，并保留自定义取色。",
            "Choose from ten preset category colors or select a custom color."
          ],
          [
            "支持归档与恢复分类，归档后保留历史记录和统计。",
            "Archive and restore categories while keeping their historical records and statistics."
          ],
          [
            "支持不选择分类，直接开始专注。",
            "Start a focus session without selecting a category."
          ],
          [
            "新增“暖橙”主题及橙色热力图配色。",
            "Add the Warm Orange theme and an orange heatmap palette."
          ],
          [
            "新增“关于知时”，提供更新记录、开源许可入口。",
            "Add About ZHI SHI with access to release notes and open-source licenses."
          ]
        ]
      },
      {
        "title": [
          "优化",
          "Improved"
        ],
        "items": [
          [
            "点击记录可直接查看详情，长按提供快捷管理操作。",
            "Click a record to view its details, or long-press it for quick management actions."
          ],
          [
            "完成学习改用应用内表单填写记录。",
            "Use an in-app form to save a record when a study session ends."
          ],
          [
            "归档与恢复使用应用内二次确认弹窗。",
            "Show in-app confirmation dialogs when archiving or restoring categories."
          ],
          [
            "优化表单按钮间距和弹窗布局。",
            "Improve form button spacing and dialog layouts."
          ],
          [
            "备份支持保存自定义分类、英文名称和归档状态。",
            "Preserve custom categories, English names, and archive status in backups."
          ]
        ]
      },
      {
        "title": [
          "说明",
          "Notes"
        ],
        "items": [
          [
            "删除分类后，历史记录保留并转为“未分类”。",
            "Deleting a category keeps its historical records and marks them as Uncategorized."
          ],
          [
            "更新记录使用本地静态数据，支持离线查看。",
            "Release notes use local static data and can be viewed offline."
          ]
        ]
      }
    ]
  },
  {
    "version": "1.0.0",
    "date": "2026-10-12",
    "summary": [
      "知时首个正式版本。",
      "First official release of ZHI SHI."
    ],
    "sections": [
      {
        "title": [
          "新增",
          "Added"
        ],
        "items": [
          [
            "支持学习专注计时，学习过程中隐藏时长，结束后展示结果。",
            "Track focused study time with the duration hidden during a session and shown when it ends."
          ],
          [
            "提供数学、英语、专业课、政治四个固定分类。",
            "Choose from four built-in categories: Mathematics, English, Major, and Politics."
          ],
          [
            "支持填写学习标题和笔记，保存日期、开始时间及学习时长。",
            "Add a study title and notes, and save the date, start time, and duration."
          ],
          [
            "支持按日期查看记录，搜索标题或笔记。",
            "Browse records by date and search titles or notes."
          ],
          [
            "长按记录可查看单次详情或删除记录。",
            "Long-press a record to view its details or delete it."
          ],
          [
            "提供每日学习目标、今日进度、近 7 天趋势、科目分布和 13 周热力图。",
            "View daily study goals, today’s progress, seven-day trends, subject distribution, and a 13-week activity heatmap."
          ],
          [
            "支持中英文切换及五种主题配色。",
            "Switch between Chinese and English and choose from five color themes."
          ],
          [
            "支持本地用户名和头像编辑。",
            "Edit your local display name and avatar."
          ],
          [
            "支持 JSON 备份导出、覆盖导入及合并去重。",
            "Export JSON backups, replace existing data on import, or merge records with duplicate removal."
          ],
          [
            "支持网页、PWA 和 Android APK，能够离线使用。",
            "Use the app offline on the web, as a PWA, or through an Android APK."
          ]
        ]
      },
      {
        "title": [
          "优化",
          "Improved"
        ],
        "items": [
          [
            "不足 25 分钟结束时增加二次确认，减少误操作。",
            "Confirm before ending a session shorter than 25 minutes to help prevent accidental exits."
          ],
          [
            "优化确认按钮布局和头像编辑入口。",
            "Improve confirmation button layouts and access to avatar editing."
          ],
          [
            "改进 Android 数据导出与分享体验",
            "Improve data export and sharing on Android."
          ]
        ]
      },
      {
        "title": [
          "说明",
          "Notes"
        ],
        "items": [
          [
            "学习数据保存在本机，无需注册账号。",
            "Study data is stored on your device. No account is required."
          ],
          [
            "不足 25 分钟的专注不会保存为学习记录",
            "Focus sessions shorter than 25 minutes are not saved as study records."
          ],
          [
            "该版本基于 2026 年 8 月 15 日完成的初版整理而成，作为后续 1.x 系列开发的基准版本。",
            "This release builds on the initial version completed on August 15, 2026, and serves as the baseline for the 1.x series."
          ]
        ]
      }
    ]
  }
];
