/**
 * サイトの文章はすべてこのファイルにあります。
 * `draft: true` の項目は「記入例」と画面に表示されます。
 * 実際の内容に書き換えたら `draft` を消してください（消すと表示もなくなります）。
 */

export const site = {
  title: 'AuroraDev（オーロラDev）｜システムエンジニア・AIエンジニア',
  description:
    '10年以上の開発経験を持つエンジニア、AuroraDev（オーロラDev）のポートフォリオ。経歴、スキル、開発実績、提供サービスを紹介しています。',
  /** ヘッダーでロゴが止まる位置。'left' にすると左端に変わります。 */
  logoSide: 'right' as 'right' | 'left',
};

export const nav = [
  { href: '#profile', label: 'プロフィール' },
  { href: '#services', label: 'サービス' },
  { href: '#career', label: '経歴' },
  { href: '#skills', label: 'スキル' },
  { href: '#works', label: '開発実績' },
  { href: '#contact', label: 'お問い合わせ' },
];

export const hero = {
  kana: 'オーロラDev',
  lead: '10年以上の開発経験を、医療の現場へ。',
  role: 'システムエンジニア、AIエンジニア、プロジェクトマネージャーを経て、現在はフリーランスとしてチームリーダーを務めています。',
};

export const profile = {
  heading: 'プロフィール',
  lead: 'つくる立場も、まとめる立場も経験してきました。',
  body: [
    'はじめまして。AuroraDev（オーロラDev）です。アメリカの大学でコンピュータ工学を学び、現地の企業でシステムエンジニアとして働きました。',
    '帰国後は日本の企業でAIエンジニアとして開発に携わり、うち2年間はプロジェクトマネージャーを務めました。2026年2月にフリーランスとなり、7月からはチームリーダーとして活動しています。',
    '高校ではダンス部に所属していました。今もダンスが好きで、このサイトの動きもダンスのリボンから着想しています。',
  ],
  facts: [
    ['呼び名', 'AuroraDev／オーロラDev（氏名は非公開）'],
    ['現在', 'フリーランスエンジニア／チームリーダー'],
    ['専門', 'システム開発、AI開発、プロジェクト管理'],
    ['学歴', 'アメリカ XX大学 コンピュータ工学科 卒業'],
    ['関心', '医療分野のシステム、ダンス'],
  ],
  /** イラストを public/ に置き、'/portrait.webp' のように指定すると差し替わります（縦横比 4:5）。 */
  portrait: { src: '', alt: 'AuroraDevのイラスト' },
};

export const vision = {
  /** 1行ずつ順に浮かび上がります */
  statement: ['もう一度、', '自分の足で', '歩けるようになった。'],
  body: [
    '2025年10月、交通事故に遭い、会社を退職しました。治療の日々を支えてくれたのは、医師や看護師の方々の誠実さです。そのおかげで、私は再び歩けるようになりました。',
    '今度は私が、技術で医療の現場を支えたい。医療分野のシステムづくりに、強い関心を持っています。',
  ],
};

export interface ServiceField {
  heading: string;
  /** id ごとのデモは components/ServiceRail.astro で対応づけています。 */
  items: { id: string; title: string; body: string; steps: { label: string; note: string; phrase: string }[] }[];
}

export const services = {
  heading: 'サービス',
  lead: 'AI、業務システム、アプリで、日々の仕事を支えます。何をつくり、どう使うかを、現場の方と一緒に設計します。',
  /** AI関連のサービス。分野ごとに一つのセクションになります。 */
  ai: {
    heading: 'AIを活用したサービス',
    items: [
      {
        id: 'documents',
        title: '書類の読み取り・転記',
        body: '問診票や申込書を撮影すると、AIが項目ごとに文字を読み取ります。担当の方が元の用紙と見比べ、確かめてから登録します。',
        steps: [
          { label: '受け取る', note: '用紙の写真やPDF', phrase: '用紙を受け取る。' },
          { label: 'AIが読み取る', note: '来院日・症状・アレルギー', phrase: '項目を読み取る。' },
          { label: '人が確かめる', note: '元の用紙と照合して登録', phrase: '元の用紙と見比べる。' },
        ],
      },
      {
        id: 'images',
        title: '画像の読み取り・物体認識',
        body: '写真に写った器具をAIが一つずつ見つけ、名前と位置を示します。数えた結果を必要数と並べるので、不足にすぐ気づけます。',
        steps: [
          { label: '受け取る', note: '器具トレーを撮影した写真', phrase: '写真を受け取る。' },
          { label: 'AIが見つける', note: '枠と名前を付け、種類ごとに集計', phrase: '器具を見つける。' },
          { label: '人が確かめる', note: '写真と必要数を見比べる', phrase: '不足を確かめる。' },
        ],
      },
      {
        id: 'records',
        title: 'データの整理・システム連携',
        body: '部署ごとに分かれたExcelやCSVを一つの表にまとめます。表記の違いをそろえ、お使いのシステムとの連携や集計も自動化します。',
        steps: [
          { label: '受け取る', note: 'Excel・CSV・入力フォーム', phrase: '表を受け取る。' },
          { label: 'AIが整理する', note: '項目と表記をそろえ、重複を検出', phrase: '表記をそろえる。' },
          { label: '人が確かめる', note: '差分を確認して既存システムへ', phrase: '差分を確かめる。' },
        ],
      },
    ],
  },
  /** システム開発のサービス */
  systems: {
    heading: '業務を支えるシステム',
    items: [
      {
        id: 'members',
        title: '会員管理',
        body: '入会の申し込みを受けると、会員証と会員名簿が自動でできあがります。更新が近い方も一覧で分かるので、案内の漏れを防げます。',
        steps: [
          { label: 'お客様が申し込む', note: 'スマホの入会フォーム', phrase: 'スマホで入会する。' },
          { label: '自動で登録する', note: '会員証の発行と名簿への追加', phrase: '会員証と名簿ができる。' },
          { label: '人が案内する', note: '更新が近い方へ早めに連絡', phrase: '更新の時期に気づく。' },
        ],
      },
      {
        id: 'tasks',
        title: 'タスク管理',
        body: '誰が、何を、いつまでに。チームの仕事を一枚のボードにまとめます。進み具合も期限も全員に見えるので、抜けや遅れを防げます。',
        steps: [
          { label: '人が書き出す', note: '内容・担当者・期限', phrase: '仕事を書き出す。' },
          { label: '自動で共有する', note: '進み具合を全員の画面に反映', phrase: '進み具合が見える。' },
          { label: '人が手を打つ', note: '期限が近い仕事を応援', phrase: '遅れる前に助け合う。' },
        ],
      },
      {
        id: 'reservations',
        title: '予約管理',
        body: 'お客様が空いている日時を選ぶと、予約表にその場で入ります。同じ枠は重ねて予約できず、前日には確認のお知らせが届きます。',
        steps: [
          { label: 'お客様が選ぶ', note: '空いている日時をスマホで', phrase: '空きを見て選ぶ。' },
          { label: '自動で受け付ける', note: '予約表に反映し、重複を防止', phrase: '予約表にすぐ入る。' },
          { label: '前日に知らせる', note: 'メールやLINEで予約を確認', phrase: '予約忘れを防ぐ。' },
        ],
      },
    ],
  },
  /** スマートフォンアプリのサービス。三つのデモは、同じ訪問サービスの一つのアプリという設定です。 */
  apps: {
    heading: '人をつなぐスマートフォンアプリ',
    items: [
      {
        id: 'chat',
        title: 'チャット・通話・会議',
        body: '用件はチャットで送り、声で話したいときはそのまま通話に切り替えます。離れた人も同じ画面に集まり、会議ができます。',
        steps: [
          { label: '文字で伝える', note: '用件をすぐに送れるチャット', phrase: '文字で伝える。' },
          { label: '声で話す', note: 'チャットからそのまま音声通話', phrase: 'そのまま声で話す。' },
          { label: '集まって話す', note: '離れた人も参加できる会議', phrase: 'みんなで相談する。' },
        ],
      },
      {
        id: 'location',
        title: '位置情報・地図',
        body: 'スマートフォンのGPSで、今いる場所を地図に表示します。担当の方がどこまで来たかが分かり、待つ方も準備ができます。',
        steps: [
          { label: '位置を共有する', note: '必要なときだけGPSをオン', phrase: '位置を共有する。' },
          { label: '地図に表示する', note: '今いる場所と到着までの時間', phrase: '今いる場所が見える。' },
          { label: '到着を知らせる', note: '近づくと自動でお知らせ', phrase: '到着に備えられる。' },
        ],
      },
      {
        id: 'payment',
        title: '認証・決済',
        body: 'ログインのときに、確認コードで本人かどうかを確かめます。支払いは登録したカードで済み、入金の記録も自動で残ります。',
        steps: [
          { label: '本人を確かめる', note: 'SMSで届く確認コード', phrase: '本人だと確かめる。' },
          { label: 'アプリで支払う', note: '登録したカードを使用', phrase: 'その場で支払う。' },
          { label: '自動で記録する', note: '入金を一覧に反映', phrase: '記録が自動で残る。' },
        ],
      },
    ],
  },
  flow: {
    heading: 'ご相談から導入まで',
    steps: [
      { title: '業務を一緒に見る', body: '今の手順と使っている道具を伺い、どの作業から始めると効果が大きいかを決めます。' },
      { title: '小さく試す', body: '実際に近いデータで試作します。読み取りの精度と、確認のしやすさを現場で確かめます。' },
      { title: '今の道具につなぐ', body: 'お使いのシステムに接続して運用を始めます。始めた後の調整も続けて行います。' },
    ],
  },
};

export interface CareerItem {
  from: string;
  to: string;
  title: string;
  place: string;
  body: string;
  /** 在籍中に担った役割 */
  within?: { from: string; to: string; title: string; body: string };
  /** 次の経歴までの出来事 */
  after?: string;
}

export const career: { heading: string; lead: string; items: CareerItem[] } = {
  heading: '経歴',
  lead: 'アメリカで学び、日本でAI開発とチームの運営に携わってきました。',
  items: [
    {
      from: '2012.8', to: '2016.5', place: 'アメリカ',
      title: 'XX大学 コンピュータ工学科 卒業',
      body: 'アメリカの大学で、コンピュータ工学を専攻しました。',
    },
    {
      from: '2016.7', to: '2019.5', place: 'アメリカ',
      title: '現地企業 システムエンジニア',
      body: '大学卒業後にアメリカの企業へ入社し、システムエンジニアとして勤務しました。',
      after: '帰国のため退職',
    },
    {
      from: '2020.2', to: '2025.10', place: '日本',
      title: '国内企業 AIエンジニア',
      body: '帰国後、日本の企業でAIエンジニアとして開発に携わりました。',
      within: {
        from: '2023.11', to: '2025.10',
        title: 'プロジェクトマネージャー',
        body: '2年間、プロジェクトマネージャーを務めました。',
      },
      after: '交通事故を機に退職し、治療を受ける',
    },
    {
      from: '2026.2', to: '', place: '',
      title: 'フリーランスエンジニア',
      body: '独立し、フリーランスとして活動を始めました。',
    },
    {
      from: '2026.7', to: '', place: '',
      title: 'チームリーダー',
      body: 'フリーランスとして活動しながら、チームリーダーを務めています。',
    },
  ],
};

/** 技術とアイコンの一覧は skills.json にあります。 */
export const techList = {
  heading: '技術一覧',
  en: 'Skills',
};

export interface Work {
  title: string;
  period: string;
  role: string;
  team: string;
  issue: string;
  action: string;
  result: string;
  tech: string[];
  /** public/ に置いた画像のパス。空の場合は模様を表示します。 */
  image?: string;
  draft?: boolean;
}

export const works: { heading: string; lead: string; items: Work[] } = {
  heading: '開発実績',
  lead: '担当した役割と、課題にどう取り組んだかを紹介します。',
  items: [
    {
      draft: true,
      title: '社内文書を検索・要約するAIアシスタント',
      period: '20XX.X – 20XX.X', role: 'プロジェクトマネージャー', team: '○名',
      issue: '必要な資料を探すのに時間がかかり、担当者によって回答に差が出ていた。',
      action: '利用部門への聞き取りから要件を整理し、試作と検証を短い周期で繰り返した。',
      result: '資料を探す時間を○○%短縮。',
      tech: ['Python', 'LLM API', 'PostgreSQL'],
    },
    {
      draft: true,
      title: '帳票を読み取り、基幹システムへ登録する仕組み',
      period: '20XX.X – 20XX.X', role: 'AIエンジニア', team: '○名',
      issue: '紙の帳票を手で入力しており、月末に作業が集中していた。',
      action: '読み取りモデルの開発と、担当者が結果を確かめる画面の実装を担当した。',
      result: '入力作業を月○○時間削減。',
      tech: ['Python', 'PyTorch', 'FastAPI'],
    },
    {
      draft: true,
      title: '業務システムの設計・開発',
      period: '20XX.X – 20XX.X', role: 'システムエンジニア', team: '○名',
      issue: '古いシステムの改修が難しく、機能の追加に時間がかかっていた。',
      action: '機能ごとに段階を分けて移行する計画を立て、設計から実装まで担当した。',
      result: '機能追加にかかる期間を○○%短縮。',
      tech: ['Java', 'React', 'AWS'],
    },
  ],
};

export const contact = {
  heading: 'まずは、現場の話を聞かせてください。',
  body: '医療現場の業務や、手間のかかっている作業について、お気軽にご相談ください。',
  /** 'mailto:...' またはフォームのURL。空の間は「準備中」と表示します。 */
  href: '',
  label: '相談する',
};
