// 宣告 Three.js 核心變數：場景、透視攝影機、WebGL 渲染器
let scene, camera, renderer;

// 宣告攝影機控制變數：初始距離(viewSize)、水平方位角、垂直俯仰角
let viewSize = 44;
// 水平方位角設為 45 度（Math.PI / 4），從右上方觀看
let cameraAzimuth = Math.PI / 4;
// 垂直俯仰角設為 45 度（Math.PI / 4），從上方 45 度往下看
let cameraElevation = Math.PI / 4;

// 宣告滑鼠左鍵拖曳旋轉攝影機的狀態變數（必須按住左鍵才旋轉）
let isDragging = false;
// 記錄前一次滑鼠 X 座標以計算水平旋轉差值
let prevMouseX = 0;
// 記錄滑鼠按下時的座標，用以區分「點擊移動」與「拖曳旋轉」
let pressMouseX = 0;
// 記錄滑鼠按下時的 Y 座標
let pressMouseY = 0;

// 宣告存放所有行人與騎腳踏車路人的陣列
let pedestrians = [];
// 宣告淡藍色水面網格物件
let waterMesh;
// 宣告可行走方形平台與橋樑陣列
let platforms = [];
// 宣告可行走橋樑線段陣列
let walkableBridges = [];
// 宣告靜態障礙物陣列（樹、人、物品、房屋）
let obstacles = [];

// 宣告 5 個集章考題點陣列與作答狀態變數
let stampPoints = [];
// 目前正在作答的集章點索引（-1 表示無開啟考題視窗）
let activeQuizIndex = -1;
// 剛關閉考題的集章點冷卻索引（避免玩家還站在圈內立刻重複彈出）
let cooldownStampIndex = -1;
// 是否剛答錯（用於在考題框內顯示紅色打叉符號）
let quizWrongAttempt = false;

// 宣告遊戲流程與玩家狀態變數
let gameStarted = false;
// 宣告玩家物件
let player = null;
// 宣告 p5.js 暱稱輸入框 DOM 元素
let nicknameInput;

// 宣告玩家角色設定選項（預設值）
const shirtColorOptions = [
  // 草莓粉
  { label: '草莓粉', hex: 0xec4899, css: '#ec4899' },
  // 天空藍
  { label: '天空藍', hex: 0x0ea5e9, css: '#0ea5e9' },
  // 薄荷綠
  { label: '薄荷綠', hex: 0x10b981, css: '#10b981' },
  // 蜜桃橘
  { label: '蜜桃橘', hex: 0xf97316, css: '#f97316' },
  // 薰衣草紫
  { label: '薰衣草紫', hex: 0xa855f7, css: '#a855f7' }
];

// 宣告頭髮顏色選項
const hairColorOptions = [
  // 深棕髮
  { label: '深棕髮', hex: 0x451a03, css: '#451a03' },
  // 金黃髮
  { label: '金黃髮', hex: 0xfacc15, css: '#facc15' },
  // 曜石黑
  { label: '曜石黑', hex: 0x1f2937, css: '#1f2937' },
  // 酒紅髮
  { label: '酒紅髮', hex: 0x881337, css: '#881337' },
  // 櫻花粉
  { label: '櫻花粉', hex: 0xf472b6, css: '#f472b6' }
];

// 玩家設定資料物件
let playerConfig = {
  // 玩家暱稱
  nickname: '市集旅人',
  // 上衣顏色索引
  shirtIdx: 0,
  // 頭髮顏色索引
  hairIdx: 0,
  // 是否戴帽子
  hasHat: true,
  // 是否背背包
  hasBackpack: true,
  // 是否帶寵物
  hasPet: true
};

// 宣告光線投射器，用於將滑鼠點擊位置轉換為 3D 地面座標
let raycaster = new THREE.Raycaster();
// 宣告滑鼠標準化裝置座標向量
let mouseNDC = new THREE.Vector2();
// 宣告地面水平平面 (Y = 0)
let groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function setup() {
  // 建立全螢幕 p5.js 畫布接收滑鼠事件與繪製圓弧方框 UI
  let cnv = createCanvas(windowWidth, windowHeight);
  // 固定定位畫布於視窗左上角
  cnv.style('position', 'fixed');
  // 設定畫布頂部距離為 0 像素
  cnv.style('top', '0px');
  // 設定畫布左側距離為 0 像素
  cnv.style('left', '0px');
  // 將 p5 畫布置於上層以接收滑鼠互動與顯示圓弧方框
  cnv.style('z-index', '1');
  // 啟用滑鼠事件感應
  cnv.style('pointer-events', 'auto');

  // 建立 p5.js 暱稱輸入框並定位在初始設定方框內
  nicknameInput = createInput(playerConfig.nickname);
  // 設定輸入框樣式
  nicknameInput.style('padding', '6px 10px');
  // 設定輸入框圓角
  nicknameInput.style('border-radius', '8px');
  // 設定輸入框邊框
  nicknameInput.style('border', '1.5px solid #cbd5e1');
  // 設定輸入框字體大小
  nicknameInput.style('font-size', '14px');
  // 設定輸入框寬度
  nicknameInput.style('width', '175px');
  // 監聽輸入框變更同步暱稱
  nicknameInput.input(() => {
    // 更新暱稱，若空白則維持預設名稱
    playerConfig.nickname = nicknameInput.value().trim() || '市集旅人';
  });
  // 同步輸入框位置
  positionNicknameInput();

  // 初始化 Three.js 3D 場景
  scene = new THREE.Scene();
  // 設定明亮天空淡藍色背景
  scene.background = new THREE.Color(0xdaf0ff);
  // 加入淡藍色霧氣增添空間深度
  scene.fog = new THREE.FogExp2(0xdaf0ff, 0.0055);

  // 建立透視攝影機：初始視角(FOV) 35 度、長寬比、近裁剪面 0.1、遠裁剪面 1000
  camera = new THREE.PerspectiveCamera(35, windowWidth / windowHeight, 0.1, 1000);
  // 依初始角度與 viewSize 更新攝影機位置
  updateCameraPosition();

  // 建立 WebGL 渲染器並開啟抗鋸齒
  renderer = new THREE.WebGLRenderer({ antialias: true });
  // 設定渲染器尺寸為視窗大小
  renderer.setSize(windowWidth, windowHeight);
  // 設定裝置像素比讓畫面更清晰
  renderer.setPixelRatio(window.devicePixelRatio);
  // 開啟陰影貼圖功能
  renderer.shadowMap.enabled = true;
  // 設定柔和陰影類型（PCFSoftShadowMap）
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // 將 Three.js 畫布固定於背景層
  renderer.domElement.style.position = 'fixed';
  // 設定 Three.js 畫布頂部距離為 0 像素
  renderer.domElement.style.top = '0px';
  // 設定 Three.js 畫布左側距離為 0 像素
  renderer.domElement.style.left = '0px';
  // 將 Three.js 畫布置於底層 zIndex 0
  renderer.domElement.style.zIndex = '0';
  // 將 Three.js 畫布加入網頁 body
  document.body.appendChild(renderer.domElement);

  // 呼叫 scene.js 初始化市集場景、平台、橋樑、聖誕樹、攤位、樹、長椅、路燈、5個集章考題點與路人
  initSceneEnvironment();
}

function draw() {
  // 清除 p5.js 2D 透明畫布內容
  clear();

  // 保險機制：若滑鼠左鍵未按下，確保不旋轉攝影機角度
  if (!mouseIsPressed || mouseButton !== LEFT) {
    // 解除拖曳旋轉狀態
    isDragging = false;
  }

  // 計算單幀時間增量（秒），並限制最大值避免切換分頁後跳動
  const dt = Math.min(deltaTime / 1000, 0.1);

  // 讓淡藍色水面產生輕微的波光上下起伏
  if (waterMesh) {
    // 依據時間正弦波微調水面高度
    waterMesh.position.y = -0.35 + Math.sin(millis() * 0.002) * 0.04;
  }

  // 更新所有走路行人與騎腳踏車路人的點對點移動與肢體/踏板動畫
  updatePedestrians(dt);

  // 遊戲開始後更新玩家移動、左上角集章進度方框、右上角資訊方框與聖誕單字考題彈窗
  if (gameStarted) {
    // 隱藏暱稱輸入框
    nicknameInput.hide();
    // 更新玩家角色
    updatePlayer(dt);
    // 左上角顯示 5 個集章點打勾進度方框（全部答對顯示完成訊息）
    drawStampProgressTopLeftBox();
    // 右上方顯示玩家角色設定與實際相關資訊方框
    drawPlayerInfoRoundedBox();
    // 若玩家觸發集章點，顯示聖誕節英文單字 4 選 1 選擇題考題視窗
    if (activeQuizIndex !== -1) {
      // 繪製聖誕節英文單字選擇題彈窗
      drawChristmasQuizModal();
    }
  } else {
    // 場景一開始先顯示圓弧方框做玩家角色設定
    nicknameInput.show();
    // 同步輸入框位置
    positionNicknameInput();
    // 繪製玩家角色設定圓弧方框與「開始玩」按鈕
    drawCharacterSetupRoundedBox();
  }

  // 渲染 3D 場景畫面
  renderer.render(scene, camera);
}

// 在整個場景的左上方顯示 5 個集章點打勾進度，全部答對時顯示完成訊息
function drawStampProgressTopLeftBox() {
  // 計算已完成（答對）題數
  const completedCount = stampPoints.filter((sp) => sp.completed).length;
  // 總題數（5 個集章點）
  const totalCount = stampPoints.length;
  // 是否全部答對
  const allCompleted = totalCount > 0 && completedCount === totalCount;

  // 左上角圓弧方框座標與尺寸
  const x = 18;
  // 頂部邊距
  const y = 18;
  // 寬度
  const w = 290;
  // 高度（全部答對時多一行完成祝賀訊息）
  const h = allCompleted ? 132 : 96;

  push();
  // 半透明淺色底板
  fill(255, 252, 245, 236);
  // 橘色圓弧邊框
  stroke(249, 115, 22);
  // 邊框粗細
  strokeWeight(2.5);
  // 繪製左上角圓弧方框
  rect(x, y, w, h, 18);

  // 標題與進度數字
  noStroke();
  // 深色文字
  fill(15, 23, 42);
  // 字體大小
  textSize(15);
  // 靠左對齊
  textAlign(LEFT, TOP);
  // 繪製集章進度標題
  text(`聖誕單字集章進度：${completedCount} / ${totalCount}`, x + 16, y + 14);

  // 繪製 5 個集章點進度格（答對顯示綠色圓底與白色打勾符號）
  for (let i = 0; i < totalCount; i++) {
    // 取得集章點狀態
    const done = stampPoints[i].completed;
    // 圓圈中心 X
    const cx = x + 36 + i * 52;
    // 圓圈中心 Y
    const cy = y + 60;

    if (done) {
      // 已答對：實心橘色/綠色圓底與打勾符號
      fill(34, 197, 94);
      // 邊框
      stroke(21, 128, 61);
      // 粗細
      strokeWeight(2);
      // 繪製圓圈
      circle(cx, cy, 34);

      // 繪製打勾符號（✓）
      noFill();
      // 白色打勾筆畫
      stroke(255);
      // 打勾線條粗細
      strokeWeight(3.2);
      // 繪製打勾折線
      beginShape();
      vertex(cx - 8, cy);
      vertex(cx - 2, cy + 7);
      vertex(cx + 9, cy - 7);
      endShape();
    } else {
      // 未答對：空心橘色圓圈與題號
      noFill();
      // 橘色邊框
      stroke(249, 115, 22);
      // 線條粗細
      strokeWeight(2.5);
      // 繪製空心圓圈
      circle(cx, cy, 34);

      // 顯示題號 1~5
      noStroke();
      // 橘色文字
      fill(234, 88, 12);
      // 字體大小
      textSize(14);
      // 置中對齊
      textAlign(CENTER, CENTER);
      // 繪製題號
      text(`${i + 1}`, cx, cy);
      // 還原對齊
      textAlign(LEFT, TOP);
    }
  }

  // 若 5 題全部答對，顯示完成訊息
  if (allCompleted) {
    // 綠色強調完成文字
    noStroke();
    // 綠色文字
    fill(22, 163, 74);
    // 字體大小
    textSize(14);
    // 靠左對齊
    textAlign(LEFT, TOP);
    // 顯示完成祝賀訊息
    text('恭喜完成！全部 5 個聖誕集章考題已通關！', x + 16, y + 92);
  }
  pop();
}

// 取得聖誕節英文單字考題彈窗的幾何區域
function getQuizModalRect() {
  // 視窗寬度
  const w = 440;
  // 視窗高度
  const h = 340;
  // 置中 X
  const x = (width - w) / 2;
  // 置中 Y
  const y = (height - h) / 2;
  // 回傳矩形資訊
  return { x, y, w, h };
}

// 繪製聖誕節英文單字選擇題考題彈窗（4 個選項，答錯顯示紅色打叉符號）
function drawChristmasQuizModal() {
  // 取得目前集章考題物件
  const quiz = stampPoints[activeQuizIndex];
  // 若無效則返回
  if (!quiz) return;

  // 取得考題視窗區域
  const modal = getQuizModalRect();

  // 半透明背景遮罩
  push();
  // 深色半透明遮罩
  fill(15, 23, 42, 110);
  // 無邊框
  noStroke();
  // 繪製遮罩
  rect(0, 0, width, height);

  // 主考題圓弧方框
  fill(255, 253, 247, 252);
  // 橘色邊框
  stroke(249, 115, 22);
  // 邊框粗細
  strokeWeight(3);
  // 繪製圓弧方框
  rect(modal.x, modal.y, modal.w, modal.h, 22);

  // 右上角關閉按鈕（✕）
  const closeBtn = getQuizCloseButtonRect();
  // 淺灰圓底
  fill(241, 245, 249);
  // 邊框
  stroke(148, 163, 184);
  // 粗細
  strokeWeight(1.5);
  // 繪製關閉圓角按鈕
  rect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 8);
  // 關閉文字
  noStroke();
  // 深灰文字
  fill(71, 85, 105);
  // 字體大小
  textSize(14);
  // 置中對齊
  textAlign(CENTER, CENTER);
  // 繪製關閉 X
  text('✕', closeBtn.x + closeBtn.w / 2, closeBtn.y + closeBtn.h / 2);

  // 考題標題
  textAlign(LEFT, TOP);
  // 橘紅色標籤字體
  fill(234, 88, 12);
  // 字體大小
  textSize(15);
  // 繪製副標題
  text(`聖誕節英文單字考題（集章點 #${activeQuizIndex + 1}）`, modal.x + 24, modal.y + 20);

  // 題目敘述文字
  fill(15, 23, 42);
  // 字體大小
  textSize(17);
  // 繪製題目內容（自動換行）
  text(quiz.question, modal.x + 24, modal.y + 52, modal.w - 48, 56);

  // 繪製 4 個選項圓弧方框按鈕
  for (let i = 0; i < quiz.options.length; i++) {
    // 取得第 i 個選項按鈕位置
    const optRect = getQuizOptionRect(i);
    // 判斷滑鼠是否懸停於該選項上
    const isHover =
      mouseX >= optRect.x &&
      mouseX <= optRect.x + optRect.w &&
      mouseY >= optRect.y &&
      mouseY <= optRect.y + optRect.h;

    // 選項按鈕底色
    fill(isHover ? color(255, 237, 213) : color(248, 250, 252));
    // 選項邊框色
    stroke(isHover ? color(249, 115, 22) : color(203, 213, 225));
    // 邊框粗細
    strokeWeight(2);
    // 繪製選項圓弧方框
    rect(optRect.x, optRect.y, optRect.w, optRect.h, 12);

    // 選項文字
    noStroke();
    // 深色文字
    fill(30, 41, 59);
    // 字體大小
    textSize(15);
    // 靠左垂直置中
    textAlign(LEFT, CENTER);
    // 繪製選項內容
    text(quiz.options[i], optRect.x + 16, optRect.y + optRect.h / 2);
  }

  // 若玩家剛剛答錯，顯示明顯的紅色打叉符號（✕）與再試一次提示
  if (quizWrongAttempt) {
    // 紅色圓底
    fill(239, 68, 68);
    // 無邊框
    noStroke();
    // 繪製紅色圓形徽章
    circle(modal.x + 42, modal.y + modal.h - 26, 26);

    // 繪製白色打叉符號（✕）
    stroke(255);
    // 打叉線條粗細
    strokeWeight(3);
    // 第一筆斜線
    line(modal.x + 36, modal.y + modal.h - 32, modal.x + 48, modal.y + modal.h - 20);
    // 第二筆斜線
    line(modal.x + 48, modal.y + modal.h - 32, modal.x + 36, modal.y + modal.h - 20);

    // 紅色提示文字
    noStroke();
    // 紅色文字
    fill(220, 38, 38);
    // 字體大小
    textSize(14);
    // 靠左對齊
    textAlign(LEFT, CENTER);
    // 繪製答錯提示
    text('答錯囉！請再選一次正確的聖誕英文單字', modal.x + 64, modal.y + modal.h - 26);
  }
  pop();
}

// 取得考題視窗第 i 個選項按鈕的矩形範圍
function getQuizOptionRect(index) {
  // 取得考題視窗
  const modal = getQuizModalRect();
  // 選項寬度
  const w = modal.w - 48;
  // 選項高度
  const h = 40;
  // 選項 X
  const x = modal.x + 24;
  // 選項 Y（依索引向下排列）
  const y = modal.y + 112 + index * 48;
  // 回傳矩形
  return { x, y, w, h };
}

// 取得考題視窗右上角關閉按鈕矩形範圍
function getQuizCloseButtonRect() {
  // 取得考題視窗
  const modal = getQuizModalRect();
  // 回傳右上角關閉按鈕位置
  return {
    x: modal.x + modal.w - 44,
    y: modal.y + 16,
    w: 28,
    h: 28
  };
}

// 取得初始角色設定圓弧方框的幾何尺寸與位置
function getSetupBoxRect() {
  // 方框寬度
  const w = 360;
  // 方框高度
  const h = 420;
  // 置中於畫面
  const x = (width - w) / 2;
  // 置中偏上
  const y = (height - h) / 2;
  // 回傳矩形資訊
  return { x, y, w, h };
}

// 同步暱稱輸入框在初始設定圓弧方框中的位置
function positionNicknameInput() {
  // 取得設定方框座標
  const box = getSetupBoxRect();
  // 定位在暱稱列右側
  nicknameInput.position(box.x + 125, box.y + 72);
}

// 在場景一開始顯示圓弧方框做玩家角色設定，按下「開始玩」才進入場景移動玩家
function drawCharacterSetupRoundedBox() {
  // 取得圓弧方框區域
  const box = getSetupBoxRect();

  // 繪製半透明遮罩凸顯設定方框
  push();
  // 遮罩顏色
  fill(15, 23, 42, 95);
  // 無邊框
  noStroke();
  // 繪製全螢幕遮罩
  rect(0, 0, width, height);
  pop();

  // 繪製主圓弧方框
  push();
  // 圓弧方框底色
  fill(255, 252, 245, 248);
  // 圓弧方框邊框色
  stroke(244, 114, 182);
  // 邊框粗細
  strokeWeight(3);
  // 繪製圓弧方框（圓角半徑 22）
  rect(box.x, box.y, box.w, box.h, 22);

  // 標題文字
  noStroke();
  // 深色文字
  fill(30, 41, 59);
  // 標題字體大小
  textSize(20);
  // 靠左對齊
  textAlign(LEFT, TOP);
  // 繪製標題
  text('玩家角色設定', box.x + 24, box.y + 22);

  // 暱稱標籤
  textSize(14);
  // 繪製暱稱標籤
  text('玩家暱稱：', box.x + 24, box.y + 77);

  // 上衣顏色標籤
  text('上衣顏色：', box.x + 24, box.y + 122);
  // 繪製 5 個上衣顏色圓弧色塊
  shirtColorOptions.forEach((opt, idx) => {
    // 色塊 X 座標
    const sx = box.x + 125 + idx * 42;
    // 色塊 Y 座標
    const sy = box.y + 116;
    // 設定色塊顏色
    fill(opt.css);
    // 選中則加粗深色外框
    stroke(
      playerConfig.shirtIdx === idx ? 15 : 148,
      playerConfig.shirtIdx === idx ? 23 : 163,
      playerConfig.shirtIdx === idx ? 42 : 184
    );
    // 邊框寬度
    strokeWeight(playerConfig.shirtIdx === idx ? 3 : 1.5);
    // 繪製圓弧色塊
    rect(sx, sy, 32, 28, 8);
  });

  // 頭髮顏色標籤
  noStroke();
  // 文字顏色
  fill(30, 41, 59);
  // 繪製頭髮顏色標籤
  text('頭髮顏色：', box.x + 24, box.y + 168);
  // 繪製 5 個頭髮顏色圓弧色塊
  hairColorOptions.forEach((opt, idx) => {
    // 色塊 X 座標
    const hx = box.x + 125 + idx * 42;
    // 色塊 Y 座標
    const hy = box.y + 162;
    // 設定髮色
    fill(opt.css);
    // 選中框線
    stroke(
      playerConfig.hairIdx === idx ? 15 : 148,
      playerConfig.hairIdx === idx ? 23 : 163,
      playerConfig.hairIdx === idx ? 42 : 184
    );
    // 邊框寬度
    strokeWeight(playerConfig.hairIdx === idx ? 3 : 1.5);
    // 繪製圓弧色塊
    rect(hx, hy, 32, 28, 8);
  });

  // 繪製三個切換開關圓弧方框（是否戴帽子、是否背背包、是否帶寵物）
  const toggles = [
    { key: 'hasHat', label: '是否戴帽子', y: box.y + 212 },
    { key: 'hasBackpack', label: '是否背背包', y: box.y + 256 },
    { key: 'hasPet', label: '是否帶寵物', y: box.y + 300 }
  ];

  // 依序繪製開關按鈕圓弧方框
  toggles.forEach((tg) => {
    // 取得目前狀態
    const active = playerConfig[tg.key];
    // 標籤文字
    noStroke();
    // 文字顏色
    fill(30, 41, 59);
    // 繪製開關名稱
    text(tg.label + '：', box.x + 24, tg.y + 6);

    // 開關圓弧方框座標與尺寸
    const bx = box.x + 125;
    // 開關 Y 座標
    const by = tg.y;
    // 開關寬度
    const bw = 96;
    // 開關高度
    const bh = 32;

    // 依是否開啟設定底色
    fill(active ? color(34, 197, 94) : color(226, 232, 240));
    // 邊框色
    stroke(active ? color(21, 128, 61) : color(148, 163, 184));
    // 邊框粗細
    strokeWeight(1.5);
    // 繪製開關圓弧方框
    rect(bx, by, bw, bh, 10);

    // 開關狀態文字
    noStroke();
    // 文字顏色
    fill(active ? 255 : 71);
    // 置中對齊
    textAlign(CENTER, CENTER);
    // 繪製是/否文字
    text(active ? '是（開啟）' : '否（關閉）', bx + bw / 2, by + bh / 2);
    // 還原靠左對齊
    textAlign(LEFT, TOP);
  });

  // 繪製「開始玩」圓弧按鈕方框
  const startBtn = getStartButtonRect();
  // 按鈕底色
  fill(236, 72, 153);
  // 按鈕邊框
  stroke(190, 24, 93);
  // 邊框粗細
  strokeWeight(2);
  // 繪製「開始玩」圓弧方框
  rect(startBtn.x, startBtn.y, startBtn.w, startBtn.h, 14);

  // 按鈕文字
  noStroke();
  // 白色文字
  fill(255);
  // 字體大小
  textSize(18);
  // 置中對齊
  textAlign(CENTER, CENTER);
  // 繪製「開始玩」
  text('開始玩', startBtn.x + startBtn.w / 2, startBtn.y + startBtn.h / 2);
  pop();
}

// 取得「開始玩」按鈕圓弧方框區域
function getStartButtonRect() {
  // 取得設定方框
  const box = getSetupBoxRect();
  // 按鈕寬度
  const w = 180;
  // 按鈕高度
  const h = 44;
  // 按鈕 X 座標置中
  const x = box.x + (box.w - w) / 2;
  // 按鈕 Y 座標位於方框下方
  const y = box.y + box.h - 62;
  // 回傳按鈕矩形
  return { x, y, w, h };
}

// 在場景右上方以 p5.js 圓弧方框顯示角色設定與實際相關資訊
function drawPlayerInfoRoundedBox() {
  // 圓弧方框寬度
  const w = 286;
  // 圓弧方框高度
  const h = 236;
  // 放置於整個場景的右上方
  const x = width - w - 18;
  // 頂部邊距
  const y = 18;

  // 繪製右上方圓弧方框
  push();
  // 半透明淺色底板
  fill(255, 252, 245, 232);
  // 圓弧方框邊框色
  stroke(244, 114, 182);
  // 邊框粗細
  strokeWeight(2.5);
  // 繪製有圓弧的方框
  rect(x, y, w, h, 18);

  // 標題與資訊文字
  noStroke();
  // 深色文字
  fill(15, 23, 42);
  // 標題字體
  textSize(16);
  // 靠左對齊
  textAlign(LEFT, TOP);
  // 繪製標題
  text('玩家資訊面板', x + 16, y + 14);

  // 取得目前玩家座標與移動狀態
  const px = player && player.mesh ? player.mesh.position.x.toFixed(1) : '0.0';
  // 玩家 Z 座標
  const pz = player && player.mesh ? player.mesh.position.z.toFixed(1) : '0.0';
  // 目前移動狀態文字
  const moveStatus = activeQuizIndex !== -1
    ? `作答集章考題 #${activeQuizIndex + 1}`
    : player && player.targetPos
      ? `前往 (${player.targetPos.x.toFixed(1)}, ${player.targetPos.z.toFixed(1)})`
      : '探索集章點中';

  // 顯示設定與實際資訊
  textSize(13);
  // 暱稱
  fill(30, 41, 59);
  // 繪製暱稱
  text(`暱稱：${playerConfig.nickname}`, x + 16, y + 42);

  // 上衣與頭髮顏色名稱
  const shirtName = shirtColorOptions[playerConfig.shirtIdx].label;
  // 髮色名稱
  const hairName = hairColorOptions[playerConfig.hairIdx].label;
  // 繪製顏色設定
  text(`上衣：${shirtName} 頭髮：${hairName}`, x + 16, y + 66);

  // 繪製上衣與髮色小色塊
  fill(shirtColorOptions[playerConfig.shirtIdx].css);
  // 上衣色塊
  rect(x + 62, y + 66, 12, 12, 3);
  // 髮色色塊
  fill(hairColorOptions[playerConfig.hairIdx].css);
  // 頭髮色塊
  rect(x + 178, y + 66, 12, 12, 3);

  // 裝備與寵物狀態
  fill(30, 41, 59);
  // 繪製裝備與寵物狀態
  text(
    `帽子：${playerConfig.hasHat ? '有' : '無'} 背包：${playerConfig.hasBackpack ? '有' : '無'} 寵物：${playerConfig.hasPet ? '有' : '無'}`,
    x + 16,
    y + 92
  );

  // 實際座標與移動狀態
  text(`目前位置：(${px}, ${pz})`, x + 16, y + 118);
  // 繪製移動狀態
  text(`狀態：${moveStatus}`, x + 16, y + 142);

  // 攝影機視角與 viewSize 資訊
  text(`視角 FOV：${Math.round(camera.fov)}° viewSize：${Math.round(viewSize)}`, x + 16, y + 166);

  // 操作提示
  fill(100, 116, 139);
  // 較小提示字體
  textSize(11.5);
  // 繪製操作說明
  text('走到空心橘色圓圈答題集章；方向鍵或點擊地面移動', x + 16, y + 194);
  pop();
}

// 依據 viewSize、水平方位角與俯仰角計算並更新攝影機位置
function updateCameraPosition() {
  // 計算水平投影距離
  const horizontalDist = viewSize * Math.cos(cameraElevation);
  // 計算攝影機 Y 軸高度
  const camY = viewSize * Math.sin(cameraElevation);
  // 計算攝影機 X 軸座標
  const camX = horizontalDist * Math.sin(cameraAzimuth);
  // 計算攝影機 Z 軸座標
  const camZ = horizontalDist * Math.cos(cameraAzimuth);

  // 設定攝影機位置
  camera.position.set(camX, camY, camZ);
  // 讓攝影機看向世界原點 (0, 0, 0)
  camera.lookAt(0, 0, 0);
}

// 滑鼠游標上下移動時，讓攝影機視角(FOV)由 50 度變化到 20 度（不自動旋轉攝影機）
function mouseMoved() {
  // 將 mouseY (0 ~ height) 映射為 FOV (50 ~ 20 度)
  let targetFov = map(mouseY, 0, height, 50, 20, true);
  // 設定攝影機視角
  camera.fov = targetFov;
  // 更新攝影機投影矩陣
  camera.updateProjectionMatrix();
}

// 按下滑鼠左鍵時處理設定方框、考題彈窗互動或記錄旋轉/點擊基準點
function mousePressed() {
  // 確認按下的是滑鼠左鍵
  if (mouseButton === LEFT) {
    // 若尚未開始遊戲，檢查是否點擊設定方框內的選項或「開始玩」按鈕
    if (!gameStarted) {
      // 處理設定方框點擊
      handleSetupBoxClick(mouseX, mouseY);
      // 尚未進入場景，不執行場景移動或旋轉
      return;
    }

    // 若目前正在顯示聖誕單字考題彈窗，優先處理考題選項點擊
    if (activeQuizIndex !== -1) {
      // 處理考題點擊
      handleQuizModalClick(mouseX, mouseY);
      // 不觸發場景移動或旋轉
      return;
    }

    // 標記進入左鍵拖曳旋轉狀態
    isDragging = true;
    // 記錄當前滑鼠 X 座標
    prevMouseX = mouseX;
    // 記錄按下時座標，用於判斷是否為單純點擊移動
    pressMouseX = mouseX;
    // 記錄按下時 Y 座標
    pressMouseY = mouseY;
  }
}

// 處理聖誕節英文單字選擇題考題視窗上的滑鼠點擊
function handleQuizModalClick(mx, my) {
  // 取得目前考題物件
  const quiz = stampPoints[activeQuizIndex];
  // 若無效則返回
  if (!quiz) return;

  // 檢查是否點擊右上角關閉按鈕
  const closeBtn = getQuizCloseButtonRect();
  // 若點中關閉按鈕
  if (
    mx >= closeBtn.x &&
    mx <= closeBtn.x + closeBtn.w &&
    my >= closeBtn.y &&
    my <= closeBtn.y + closeBtn.h
  ) {
    // 設定冷卻集章點避免立刻重複彈出
    cooldownStampIndex = activeQuizIndex;
    // 關閉考題彈窗
    activeQuizIndex = -1;
    // 重置答錯狀態
    quizWrongAttempt = false;
    // 返回
    return;
  }

  // 檢查 4 個選項按鈕點擊
  for (let i = 0; i < quiz.options.length; i++) {
    // 取得選項矩形
    const optRect = getQuizOptionRect(i);
    // 判斷是否點中該選項
    if (
      mx >= optRect.x &&
      mx <= optRect.x + optRect.w &&
      my >= optRect.y &&
      my <= optRect.y + optRect.h
    ) {
      // 判斷是否答對
      if (i === quiz.correctIndex) {
        // 答對：在原本地點上把空心橘色圓圈改成實心橘色圓圈，並更新左上角打勾進度
        markStampCompleted(activeQuizIndex);
        // 關閉考題視窗
        activeQuizIndex = -1;
        // 重置答錯標記
        quizWrongAttempt = false;
      } else {
        // 答錯：顯示紅色打叉符號（✕）
        quizWrongAttempt = true;
      }
      // 返回
      return;
    }
  }
}

// 處理初始角色設定圓弧方框上的滑鼠點擊
function handleSetupBoxClick(mx, my) {
  // 取得設定方框
  const box = getSetupBoxRect();

  // 檢查上衣顏色 5 個色塊點擊
  for (let idx = 0; idx < shirtColorOptions.length; idx++) {
    // 色塊 X
    const sx = box.x + 125 + idx * 42;
    // 色塊 Y
    const sy = box.y + 116;
    // 判斷點擊範圍
    if (mx >= sx && mx <= sx + 32 && my >= sy && my <= sy + 28) {
      // 更新上衣顏色索引
      playerConfig.shirtIdx = idx;
      // 返回
      return;
    }
  }

  // 檢查頭髮顏色 5 個色塊點擊
  for (let idx = 0; idx < hairColorOptions.length; idx++) {
    // 色塊 X
    const hx = box.x + 125 + idx * 42;
    // 色塊 Y
    const hy = box.y + 162;
    // 判斷點擊範圍
    if (mx >= hx && mx <= hx + 32 && my >= hy && my <= hy + 28) {
      // 更新頭髮顏色索引
      playerConfig.hairIdx = idx;
      // 返回
      return;
    }
  }

  // 檢查三個開關圓弧方框點擊
  const toggles = [
    { key: 'hasHat', y: box.y + 212 },
    { key: 'hasBackpack', y: box.y + 256 },
    { key: 'hasPet', y: box.y + 300 }
  ];

  // 走訪開關
  for (let i = 0; i < toggles.length; i++) {
    // 取出開關
    const tg = toggles[i];
    // 開關 X
    const bx = box.x + 125;
    // 開關 Y
    const by = tg.y;
    // 判斷點擊範圍
    if (mx >= bx && mx <= bx + 96 && my >= by && my <= by + 32) {
      // 切換布林值
      playerConfig[tg.key] = !playerConfig[tg.key];
      // 返回
      return;
    }
  }

  // 檢查「開始玩」按鈕點擊
  const startBtn = getStartButtonRect();
  // 判斷是否點中「開始玩」
  if (
    mx >= startBtn.x &&
    mx <= startBtn.x + startBtn.w &&
    my >= startBtn.y &&
    my <= startBtn.y + startBtn.h
  ) {
    // 讀取最新輸入框暱稱
    playerConfig.nickname = nicknameInput.value().trim() || '市集旅人';
    // 隱藏輸入框
    nicknameInput.hide();
    // 標記遊戲已開始
    gameStarted = true;
    // 依玩家設定在場景中建立玩家角色
    spawnPlayerCharacter({
      nickname: playerConfig.nickname,
      shirtColor: shirtColorOptions[playerConfig.shirtIdx].hex,
      hairColor: hairColorOptions[playerConfig.hairIdx].hex,
      hasHat: playerConfig.hasHat,
      hasBackpack: playerConfig.hasBackpack,
      hasPet: playerConfig.hasPet
    });
  }
}

// 只有按住滑鼠左鍵拖曳時才旋轉攝影機角度，並同步更新上下游標對應的視角
function mouseDragged() {
  // 若正在顯示考題彈窗則不旋轉攝影機
  if (activeQuizIndex !== -1) return;

  // 必須正在左鍵拖曳且滑鼠左鍵處於按下狀態才旋轉攝影機
  if (isDragging && mouseIsPressed && mouseButton === LEFT) {
    // 計算水平拖曳位移量
    let dx = mouseX - prevMouseX;
    // 更新前一次滑鼠 X 座標
    prevMouseX = mouseX;
    // 調整攝影機水平方位角
    cameraAzimuth -= dx * 0.008;
    // 更新攝影機空間座標
    updateCameraPosition();

    // 同步依滑鼠上下位置更新 50 度到 20 度的視角
    let targetFov = map(mouseY, 0, height, 50, 20, true);
    // 設定攝影機視角
    camera.fov = targetFov;
    // 更新投影矩陣
    camera.updateProjectionMatrix();
  }
}

// 放開滑鼠按鍵時結束旋轉狀態；若為短距離點擊則讓玩家移動到滑鼠按下的位置
function mouseReleased() {
  // 若原本處於左鍵拖曳狀態且無考題彈窗
  if (isDragging && gameStarted && activeQuizIndex === -1) {
    // 計算滑鼠按下與放開的總位移
    const moveDist = Math.hypot(mouseX - pressMouseX, mouseY - pressMouseY);
    // 若位移小於 6 像素，視為滑鼠按下移動指令
    if (moveDist < 6) {
      // 將滑鼠螢幕座標轉換為 3D 地面座標並設定玩家目標位置
      setPlayerTargetFromScreen(mouseX, mouseY);
    }
  }
  // 取消拖曳旋轉標記
  isDragging = false;
}

// 將螢幕滑鼠座標投射到 3D 地面 (Y = 0) 並設定玩家移動目標（不可走水面、不穿過障礙物）
function setPlayerTargetFromScreen(mx, my) {
  // 轉換為標準化裝置座標 NDC (-1 ~ +1)
  mouseNDC.x = (mx / width) * 2 - 1;
  // Y 軸反向
  mouseNDC.y = -(my / height) * 2 + 1;

  // 從攝影機發射光線
  raycaster.setFromCamera(mouseNDC, camera);
  // 計算與地面平面 (Y = 0) 的交點
  const hitPoint = new THREE.Vector3();
  // 若有交點
  if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
    // 確認點擊點在可行走地面（平台或橋樑，非水面）且不在障礙物內
    if (isWalkableLand(hitPoint.x, hitPoint.z) && !isBlockedByObstacle(hitPoint.x, hitPoint.z)) {
      // 設定玩家目標點
      player.targetPos = new THREE.Vector3(hitPoint.x, 0, hitPoint.z);
    }
  }
}

// 滑鼠滾輪改變 viewSize 進行鏡頭縮放
function mouseWheel(event) {
  // 依滾輪增量調整 viewSize
  viewSize += event.delta * 0.02;
  // 限制 viewSize 範圍在 16 到 95 之間
  viewSize = constrain(viewSize, 16, 95);
  // 更新攝影機距離位置
  updateCameraPosition();
  // 阻止瀏覽器預設捲動
  return false;
}

// 視窗大小改變時同步調整畫布與攝影機長寬比
function windowResized() {
  // 調整 p5 畫布尺寸
  resizeCanvas(windowWidth, windowHeight);
  // 同步輸入框位置
  positionNicknameInput();
  // 更新攝影機長寬比
  camera.aspect = windowWidth / windowHeight;
  // 更新攝影機投影矩陣
  camera.updateProjectionMatrix();
  // 調整 Three.js 渲染器尺寸
  renderer.setSize(windowWidth, windowHeight);
}