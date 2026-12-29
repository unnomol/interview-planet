import bytedanceFangheng from '../assets/posts/bytedance-fangheng.jpg'
import tencentDatacenter from '../assets/posts/tencent-datacenter.jpg'
import xiaohongshuFuxing from '../assets/posts/xiaohongshu-fuxing.jpg'
import alibabaBinjiang from '../assets/posts/alibaba-binjiang.jpg'
import meituanDeliveryVehicle from '../assets/posts/meituan-delivery-vehicle.jpg'
import baiduTechPark from '../assets/posts/baidu-tech-park.jpg'
import meituanRider from '../assets/posts/meituan-rider.jpg'
import tencentSign from '../assets/posts/tencent-sign.jpg'
import bytedanceFeishu from '../assets/posts/bytedance-feishu.jpg'
import xiaohongshuCourtyard from '../assets/posts/xiaohongshu-courtyard.jpg'

export const coverLicenses = {
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
} as const

export interface PostCover {
  src: string
  alt: string
  credit?: {
    author: string
    source: string
    license: keyof typeof coverLicenses
  }
}

// 每篇示例面经直接引用完整的本地照片。来源链接只用于署名。
function commonsPhoto(
  src: string,
  alt: string,
  author: string,
  filename: string,
  license: keyof typeof coverLicenses = 'CC BY-SA 4.0',
): PostCover {
  const source =
    'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(filename.replaceAll(' ', '_'))
  return { src, alt, credit: { author, source, license } }
}

export interface Interview {
  id: string
  title: string
  shortTitle: string
  cover: PostCover
  company: string
  job: string
  type: string
  author: string
  authorId?: number
  avatar: number | string
  minutesAgo: number
  views: number
  likes: number
  favorites: number
  summary: string
  sections: [string, string][]
}

export const interviews: Interview[] = [
  {
    id: '1',
    cover: commonsPhoto(
      bytedanceFangheng,
      '北京方恒时尚中心的字节跳动办公区入口',
      'N509FZ',
      'Fangheng Fashion Center with ByteDance markings (20220728154237).jpg',
    ),
    author: '代码小宇宙',
    avatar: 0,
    minutesAgo: 125,
    title: '字节跳动前端实习面经，三轮技术面全记录',
    shortTitle: '字节跳动前端三轮面试复盘',
    company: '字节跳动',
    job: '前端开发',
    type: '实习',
    views: 12860,
    likes: 328,
    favorites: 216,
    summary:
      '从投递到拿到 Offer 一共两周，三轮面试都围绕简历上的项目展开。整理了被反复追问的 Vue 响应式、浏览器缓存和手写题，分享给正在准备实习的同学。',
    sections: [
      [
        '一面 · 从列表卡顿聊起',
        '我展示了自己做的长列表。面试官让我先解释怎么判断是请求慢还是渲染慢，然后把数据量从一百条加到一万条，问我会怎样设计虚拟滚动。最后一道题是手写一个支持取消的防抖函数。',
      ],
      [
        '二面 · Vue 和浏览器缓存',
        '先聊了 ref 和 reactive 的使用场景，又问到为什么解构后有时会丢失响应性。接下来给了一个具体场景：新版本上线后，有用户依然打开旧页面，该怎么定位？我画出 HTML 和静态资源的请求过程来解释。',
      ],
      [
        '三面 · 项目的取舍',
        '面试官把项目里的并发请求改成了弱网场景，让我讲清楚为什么取消旧请求，以及怎么避免旧数据覆盖新结果。回头看，准备两个确实遇到过的问题，比背很多术语更有用。',
      ],
    ],
  },
  {
    id: '2',
    cover: commonsPhoto(
      tencentDatacenter,
      '腾讯滨海大厦展厅的数据中心机柜展示',
      'MEAIYAVT 206 Liowcms',
      'SZ 深圳 Shenzhen 南山区 Nanshan Binhai Blvd 騰訊海濱大廈 Tencent Seafront Towers 參觀 site visit June 2023 Px3 03.jpg',
    ),
    author: '一颗小橙子',
    avatar: 2,
    minutesAgo: 267,
    title: '腾讯微信后台开发一面，聊了 80 分钟的项目和基础',
    shortTitle: '腾讯微信后台开发一面回顾',
    company: '腾讯',
    job: '后端开发',
    type: '校招',
    views: 8732,
    likes: 245,
    favorites: 163,
    summary:
      '面试官从我做的秒杀项目切入，一路问到 Redis、MySQL 索引和消息队列。最后留了二十分钟写算法，记录一下当时没答好的两个问题。',
    sections: [
      [
        '项目怎么保证不超卖',
        '我先画出了下单链路。面试官接着问，库存扣减成功但写订单失败怎么办？我讲了幂等、重试和对账，后来发现自己没说明怎么识别重复消息。',
      ],
      [
        '索引与手写题',
        '给出一个订单表，让我按用户和时间查最近十笔订单，设计联合索引并解释依据。手写题是合并多个有序链表，写完后需要分析时间复杂度。',
      ],
      [
        '回去补的功课',
        '我用本地样例重新看了一遍执行计划，比较不同索引下扫描的行数，也为失败重试补了几条测试用例。',
      ],
    ],
  },
  {
    id: '3',
    cover: commonsPhoto(
      xiaohongshuFuxing,
      '小红书办公地上海 SOHO 复兴广场外景',
      'N509FZ',
      'SOHO Fuxing Plaza (20250610160414).jpg',
    ),
    author: '橘猫不加班',
    avatar: 1,
    minutesAgo: 38,
    title: '小红书产品经理实习面经，如何拆解一个收藏功能？',
    shortTitle: '小红书产品实习高频追问',
    company: '小红书',
    job: '产品经理',
    type: '实习',
    views: 9654,
    likes: 312,
    favorites: 202,
    summary:
      '原本以为会被问很多产品分析框架，没想到面试官让我现场打开收藏夹，讲一个自己找不到笔记的经历，再给出优化方案。',
    sections: [
      [
        '先把用户说清楚',
        '我从做旅行攻略时的经历出发，区分了随手保存和带着计划整理两种场景。追问是如果只能选一种场景，会先做哪一种？',
      ],
      [
        '方案与指标',
        '我选了找回旧笔记的场景，画出搜索和分类两条路径，讨论可以怎样衡量找到目标笔记的时间，还要关注新功能有没有干扰原来的浏览。',
      ],
    ],
  },
  {
    id: '4',
    cover: commonsPhoto(
      alibabaBinjiang,
      '杭州阿里巴巴滨江园区的办公楼和连廊',
      'Danielinblue',
      'Alibaba Binjiang Park.jpg',
    ),
    author: '南风同学',
    avatar: 4,
    minutesAgo: 480,
    title: '阿里巴巴 Java 校招，二面是怎样深挖项目的',
    shortTitle: '阿里 Java 二面项目深挖',
    company: '阿里巴巴',
    job: '后端开发',
    type: '校招',
    views: 11920,
    likes: 399,
    favorites: 282,
    summary:
      '这轮没有按知识点挨个问，全程抓着简历里的接口优化展开。复盘了我怎样解释慢查询、线程池和压测结果。',
    sections: [
      [
        '为什么要做这次优化',
        '我先讲用户打开报表时遇到的等待，再展示日志里最慢的查询。面试官希望我给出优化前后的对照数据，并解释如何排除缓存预热的影响。',
      ],
      [
        '一处意外的追问',
        '被问到线程池队列满了怎么办时，我说了几种拒绝策略。面试官继续让我选一种适合这个导出任务的策略，还要给用户明确的反馈。',
      ],
    ],
  },
  {
    id: '5',
    cover: commonsPhoto(
      meituanDeliveryVehicle,
      '驶过街头的美团无人配送车',
      'Anonymousfox36',
      'Meituan autonomous delivery vehicle IMG003.jpg',
    ),
    author: '阿梨在画图',
    avatar: 7,
    minutesAgo: 82,
    title: '美团交互设计面试，作品集里最值得讲的两页',
    shortTitle: '美团交互作品集怎么讲',
    company: '美团',
    job: '设计',
    type: '社招',
    views: 4861,
    likes: 143,
    favorites: 79,
    summary:
      '准备了五个项目，最后只讲了其中一个的两个页面。面试官更关心我怎么发现问题，以及为什么放弃了第一版方案。',
    sections: [
      [
        '带着任务看页面',
        '我展示了用户在结算页修改地址的录屏，标出了每次犹豫的地方，再放出两版布局让面试官比较。',
      ],
      [
        '遇到分歧怎么办',
        '面试官让我举一次和产品意见不同的例子。我复述了当时各自的判断依据，解释团队最后如何通过小范围测试作出选择。',
      ],
    ],
  },
  {
    id: '6',
    cover: commonsPhoto(
      baiduTechPark,
      '北京百度科技园外墙上的百度标志',
      'N509FZ',
      'Baidu Technology Park at ZPark Phase II (20220502113558).jpg',
    ),
    author: '林小满',
    avatar: 5,
    minutesAgo: 980,
    title: '百度算法岗面试复盘，从召回到排序',
    shortTitle: '百度算法岗面试复盘',
    company: '百度',
    job: '算法',
    type: '校招',
    views: 6685,
    likes: 182,
    favorites: 109,
    summary:
      '简历上写了一个推荐系统练习，面试时就从训练数据聊到了线上指标。把几道印象深刻的追问和准备方法整理在了一起。',
    sections: [
      [
        '从样本开始',
        '面试官让我解释负样本从哪里来，以及用户没有看到的内容能不能直接当作负反馈。我画了数据采集的流程，把曝光和点击分开说明。',
      ],
      [
        '模型如何比较',
        '被问到离线效果好但线上点击下降怎么办，我先检查样本分布，再讨论新用户和老用户有没有不同表现。',
      ],
    ],
  },
  {
    id: '7',
    cover: commonsPhoto(
      meituanRider,
      '青岛街头身穿黄色制服的美团外卖骑手',
      'Benlisquare',
      'Food delivery driver in Qingdao.jpg',
    ),
    author: '白白要早睡',
    avatar: 3,
    minutesAgo: 1550,
    title: '美团测试开发一面，现场设计外卖订单用例',
    shortTitle: '美团测开一面真题回忆',
    company: '美团',
    job: '测试开发',
    type: '实习',
    views: 3950,
    likes: 97,
    favorites: 67,
    summary:
      '从用户下单聊到商家接单，最有意思的是取消和接单同时发生该怎么测试。这里记录了我的拆题过程。',
    sections: [
      [
        '画出订单状态图',
        '我把下单、支付、接单和取消画成状态图，先覆盖正常路径，再补充超时、重复点击和网络中断的情况。',
      ],
      [
        '面试后的反思',
        '当时我关注了前台结果，忘了说明如何检查后台记录和通知。现在会在每条用例后写清楚验证的入口。',
      ],
    ],
  },
  {
    id: '8',
    cover: commonsPhoto(
      tencentSign,
      '深圳腾讯滨海大厦内的腾讯标志墙',
      'MEAIYAVT 206 Liowcms',
      'SZ 深圳 Shenzhen 南山区 Nanshan Binhai Blvd 騰訊海濱大廈 Tencent Seafront Towers 參觀 site visit June 2023 Px3 02.jpg',
    ),
    author: '星际漫游者',
    avatar: 6,
    minutesAgo: 2890,
    title: '秋招前端面经，腾讯二面手写题复盘',
    shortTitle: '腾讯秋招前端手写题整理',
    company: '腾讯',
    job: '前端开发',
    type: '校招',
    views: 10580,
    likes: 267,
    favorites: 231,
    summary:
      '一道异步任务并发控制题追问了三次。从基础实现到处理失败，我把面试时的思路和踩过的坑记了下来。',
    sections: [
      [
        '先约定输入输出',
        '我先问清楚是否需要保持结果顺序、一个任务失败后是否继续执行，再在纸上写了两个测试样例。',
      ],
      [
        '继续追问',
        '面试官问如果任务是逐个加入的怎么办。我把等待队列和运行中的数量分开管理，每个任务结束后再检查是否可以启动下一个。',
      ],
    ],
  },
  {
    id: '9',
    cover: commonsPhoto(
      bytedanceFeishu,
      '时尚万科中心楼顶的抖音集团和飞书标志',
      'TurnOnTheNight',
      'Douyin Group and Feishu logos on Fashion Vanke Center 20260620143040.jpg',
    ),
    author: '熊猫同学',
    avatar: 8,
    minutesAgo: 1890,
    title: '字节跳动数据分析实习，业务题和 SQL 各一半',
    shortTitle: '字节数据分析实习业务题',
    company: '字节跳动',
    job: '数据分析',
    type: '实习',
    views: 7864,
    likes: 182,
    favorites: 135,
    summary:
      '面试官给了一条突然下降的留存曲线，让我在没有更多数据的情况下先列出排查顺序，再用 SQL 算出次日留存。',
    sections: [
      [
        '先确认统计口径',
        '我先核对日期范围和埋点是否变化，接着比较不同渠道的新增用户占比，最后再看产品改动可能带来的影响。',
      ],
      [
        'SQL 题',
        '手写部分需要处理同一用户一天多次登录的情况。我先给用户和日期去重，再按注册日分组，补充了跨月的例子。',
      ],
    ],
  },
  {
    id: '10',
    cover: commonsPhoto(
      xiaohongshuCourtyard,
      '小红书办公地上海 SOHO 复兴广场的庭院',
      'xiquinhosilva',
      'Xintiandi 21721-Shanghai (32892320942).jpg',
      'CC BY 2.0',
    ),
    author: '木木',
    avatar: 4,
    minutesAgo: 3700,
    title: '小红书前端社招，聊聊图片加载和瀑布流',
    shortTitle: '小红书前端性能优化实战',
    company: '小红书',
    job: '前端开发',
    type: '社招',
    views: 5320,
    likes: 138,
    favorites: 91,
    summary:
      '信息流项目里最容易被忽略的是图片加载前后的布局变化。复盘这次面试里关于占位、懒加载和滚动恢复的问题。',
    sections: [
      [
        '第一屏怎么排',
        '我讲了如何根据图片的宽高预留位置，以及在两列高度不同的情况下决定新卡片放在哪一列。',
      ],
      [
        '从详情页返回',
        '面试官让我解释为什么只记住滚动距离还不够。我们讨论了数据更新和图片尺寸变化，最后选择记住可见卡片和卡片内偏移。',
      ],
    ],
  },
]
