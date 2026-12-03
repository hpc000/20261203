// 初始化可愛購物商圈市集 3D 場景、燈光、水面、平台、橋樑、聖誕樹、攤位、樹、長椅、路燈、5個集章考題點、路人與玩家
function initSceneEnvironment() {
  // 重置碰撞障礙物清單與平台清單
  obstacles = [];
  // 重置方形平台清單
  platforms = [];
  // 重置橋樑清單
  walkableBridges = [];
  // 重置行人與騎士清單
  pedestrians = [];
  // 重置 5 個集章考題點清單
  stampPoints = [];

  // 設定環境光與柔和陰影平行光
  setupLights();
  // 建立淡藍色水面
  createWaterSurface();

  // 定義 3 塊方形平台位置與尺寸
  const platformConfigs = [
    // 左後方第 1 塊平台（文創與甜點市集區）
    { x: -13, z: -7, size: 13 },
    // 中前方第 2 塊平台（中央購物市集廣場）
    { x: 0, z: 7.5, size: 14 },
    // 右後方第 3 塊平台（花藝與飲品市集區）
    { x: 14.5, z: -5.5, size: 13 }
  ];

  // 建立 3 塊頂面淡粉色、側面黃黑斜條紋的方形平台
  platformConfigs.forEach((cfg) => {
    // 建立平台，高度設為 1.4
    createPlatform(cfg.x, cfg.z, cfg.size, 1.4);
  });

  // 建立連接第 1 塊與第 2 塊平台的黃色欄杆橋樑
  createBridge(new THREE.Vector3(-8.8, 0, -1.5), new THREE.Vector3(-4.8, 0, 2.5), 3.0);
  // 建立連接第 2 塊與第 3 塊平台的黃色欄杆橋樑
  createBridge(new THREE.Vector3(5.6, 0, 3.8), new THREE.Vector3(9.8, 0, -1.2), 3.0);

  // 加上一棵深綠色聖誕樹（紅色彩帶裝飾＋最頂端黃色蝴蝶結）
  createChristmasTree(0.0, 9.2, 1.15);

  // 在 3 塊平台上建立可愛的購物商圈市集攤位、商品展示桌與遮陽傘
  placeMarketStalls();

  // 在 3 塊平台上擺放綠色與粉色的多邊形樹
  placeTreesOnPlatforms();

  // 在 3 塊平台上擺放長椅與路燈
  placeBenchesAndLamps();

  // 在地圖上放置 5 個聖誕節英文單字考題集章點（初始為空心橘色圓圈）
  setupChristmasQuizStamps();

  // 建立多位走路行人與騎腳踏車路人，設定點對點移動路徑
  setupPedestriansAndCyclists();
}

// 設定柔和陰影平行光與環境半球光
function setupLights() {
  // 建立半球光提供柔和天空與水面反光
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x9ecae1, 0.78);
  // 設定半球光位置
  hemiLight.position.set(0, 40, 0);
  // 加入場景
  scene.add(hemiLight);

  // 建立平行光產生柔和陰影
  const dirLight = new THREE.DirectionalLight(0xfffdf5, 0.95);
  // 設定光源位於右上方
  dirLight.position.set(22, 36, 20);
  // 開啟陰影投射
  dirLight.castShadow = true;
  // 設定陰影貼圖寬度
  dirLight.shadow.mapSize.width = 2048;
  // 設定陰影貼圖高度
  dirLight.shadow.mapSize.height = 2048;
  // 設定陰影攝影機範圍半徑
  const d = 34;
  // 設定陰影攝影機左邊界
  dirLight.shadow.camera.left = -d;
  // 設定陰影攝影機右邊界
  dirLight.shadow.camera.right = d;
  // 設定陰影攝影機上邊界
  dirLight.shadow.camera.top = d;
  // 設定陰影攝影機下邊界
  dirLight.shadow.camera.bottom = -d;
  // 設定近裁剪面
  dirLight.shadow.camera.near = 1;
  // 設定遠裁剪面
  dirLight.shadow.camera.far = 110;
  // 調整陰影偏移避免條紋偽影
  dirLight.shadow.bias = -0.0005;
  // 設定陰影模糊半徑讓陰影更柔和
  dirLight.shadow.radius = 3.5;
  // 加入場景
  scene.add(dirLight);
}

// 建立淡藍色水面
function createWaterSurface() {
  // 建立寬廣水面平面幾何體
  const waterGeo = new THREE.PlaneGeometry(260, 260, 32, 32);
  // 建立淡藍色標準材質
  const waterMat = new THREE.MeshStandardMaterial({
    // 淡藍色
    color: 0x87cefa,
    // 適度光滑表面
    roughness: 0.25,
    // 輕微金屬反射
    metalness: 0.1,
    // 啟用透明度
    transparent: true,
    // 設定透明度
    opacity: 0.92
  });
  // 建立水面網格
  waterMesh = new THREE.Mesh(waterGeo, waterMat);
  // 水平旋轉水面
  waterMesh.rotation.x = -Math.PI / 2;
  // 設定水面高度在平台頂面下方
  waterMesh.position.y = -0.35;
  // 接收平台與物體的柔和陰影
  waterMesh.receiveShadow = true;
  // 加入場景
  scene.add(waterMesh);
}

// 動態建立黃黑斜條紋貼圖供平台側面使用
function createHazardStripeTexture() {
  // 建立離屏 Canvas
  const stripeCanvas = document.createElement('canvas');
  // 設定 Canvas 寬度
  stripeCanvas.width = 256;
  // 設定 Canvas 高度
  stripeCanvas.height = 64;
  // 取得 2D 繪圖上下文
  const ctx = stripeCanvas.getContext('2d');

  // 填滿亮黃色底色
  ctx.fillStyle = '#facc15';
  // 繪製底色矩形
  ctx.fillRect(0, 0, stripeCanvas.width, stripeCanvas.height);

  // 設定黑色斜條紋顏色
  ctx.fillStyle = '#1f2937';
  // 設定條紋寬度
  const stripeWidth = 24;
  // 迴圈繪製 45 度黑色斜條紋
  for (let x = -64; x < stripeCanvas.width + 64; x += stripeWidth * 2) {
    // 開始路徑
    ctx.beginPath();
    // 左上點
    ctx.moveTo(x, 0);
    // 右上點
    ctx.lineTo(x + stripeWidth, 0);
    // 右下點
    ctx.lineTo(x + stripeWidth - 64, 64);
    // 左下點
    ctx.lineTo(x - 64, 64);
    // 封閉路徑
    ctx.closePath();
    // 填滿黑色
    ctx.fill();
  }

  // 建立 Three.js 紋理貼圖
  const texture = new THREE.CanvasTexture(stripeCanvas);
  // 水平重複平鋪
  texture.wrapS = THREE.RepeatWrapping;
  // 垂直夾緊邊緣
  texture.wrapT = THREE.ClampToEdgeWrapping;
  // 設定重複次數
  texture.repeat.set(4, 1);
  // 回傳貼圖
  return texture;
}

// 建立浮在水面的方形平台（頂面淡粉色、側面黃黑斜條紋）並記錄可行走區域
function createPlatform(x, z, size, height) {
  // 建立黃黑斜條紋貼圖
  const stripeTex = createHazardStripeTexture();

  // 側面材質（黃黑斜條紋）
  const sideMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.6 });
  // 頂面材質（淡粉色）
  const topMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.8 });
  // 底面材質（深灰色）
  const bottomMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });

  // 六面材質陣列：[右, 左, 頂, 底, 前, 後]
  const materials = [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];

  // 建立方形平台幾何體
  const geo = new THREE.BoxGeometry(size, height, size);
  // 建立平台網格
  const platform = new THREE.Mesh(geo, materials);
  // 使平台頂面精準對齊 Y = 0
  platform.position.set(x, -height / 2, z);
  // 接收陰影
  platform.receiveShadow = true;
  // 投射陰影
  platform.castShadow = true;
  // 加入場景
  scene.add(platform);

  // 記錄方形平台範圍供玩家行走判定使用（不能走水面）
  platforms.push({
    // 平台中心 X
    x,
    // 平台中心 Z
    z,
    // 平台半邊長
    halfSize: size / 2
  });

  // 建立平台邊緣深色壓邊
  const trimGeo = new THREE.BoxGeometry(size + 0.12, 0.14, size + 0.12);
  // 壓邊材質
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  // 壓邊網格
  const trim = new THREE.Mesh(trimGeo, trimMat);
  // 設定壓邊位置
  trim.position.set(x, -0.07, z);
  // 接收陰影
  trim.receiveShadow = true;
  // 加入場景
  scene.add(trim);
}

// 建立連接平台的橋樑與兩側黃色欄杆（全由方塊與圓柱組成）並記錄為可行走通道
function createBridge(startVec, endVec, width) {
  // 建立橋樑群組
  const bridgeGroup = new THREE.Group();

  // 計算橋長
  const distance = startVec.distanceTo(endVec);
  // 計算兩端點中點
  const midPoint = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);

  // 記錄橋樑可行走線段範圍
  walkableBridges.push({
    // 起點 X
    x1: startVec.x,
    // 起點 Z
    z1: startVec.z,
    // 終點 X
    x2: endVec.x,
    // 終點 Z
    z2: endVec.z,
    // 橋面半寬
    halfWidth: width * 0.45
  });

  // 建立橋面方塊
  const deckGeo = new THREE.BoxGeometry(width, 0.28, distance + 1.2);
  // 橋面材質
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xfff1f2, roughness: 0.75 });
  // 橋面網格
  const deck = new THREE.Mesh(deckGeo, deckMat);
  // 設定橋面高度
  deck.position.y = -0.1;
  // 接收陰影
  deck.receiveShadow = true;
  // 投射陰影
  deck.castShadow = true;
  // 加入橋樑群組
  bridgeGroup.add(deck);

  // 黃色欄杆材質
  const yellowRailMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 });

  // 在橋樑左右兩側建立黃色欄杆
  [-width / 2 + 0.12, width / 2 - 0.12].forEach((sideX) => {
    // 頂部橫向黃色扶手（方塊）
    const topBarGeo = new THREE.BoxGeometry(0.12, 0.12, distance + 1.0);
    // 頂部扶手網格
    const topBar = new THREE.Mesh(topBarGeo, yellowRailMat);
    // 設定位置
    topBar.position.set(sideX, 0.85, 0);
    // 投射陰影
    topBar.castShadow = true;
    // 加入群組
    bridgeGroup.add(topBar);

    // 中層橫向黃色護欄（方塊）
    const midBarGeo = new THREE.BoxGeometry(0.08, 0.08, distance + 1.0);
    // 中層護欄網格
    const midBar = new THREE.Mesh(midBarGeo, yellowRailMat);
    // 設定位置
    midBar.position.set(sideX, 0.45, 0);
    // 投射陰影
    midBar.castShadow = true;
    // 加入群組
    bridgeGroup.add(midBar);

    // 垂直圓柱立柱數量段數
    const postCount = 5;
    // 建立垂直圓柱立柱
    for (let i = 0; i <= postCount; i++) {
      // 計算立柱沿橋長偏移
      const zOffset = -distance / 2 + (distance / postCount) * i;
      // 立柱圓柱幾何體
      const postGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.9, 10);
      // 立柱網格
      const post = new THREE.Mesh(postGeo, yellowRailMat);
      // 設定位置
      post.position.set(sideX, 0.45, zOffset);
      // 投射陰影
      post.castShadow = true;
      // 加入群組
      bridgeGroup.add(post);
    }
  });

  // 移動橋樑群組至中點
  bridgeGroup.position.copy(midPoint);
  // 朝向終點方向
  bridgeGroup.lookAt(endVec);
  // 加入場景
  scene.add(bridgeGroup);
}

// 建立深綠色聖誕樹（圓柱樹幹＋深綠色多面體層疊樹冠＋紅色彩帶裝飾＋最頂端黃色蝴蝶結）
function createChristmasTree(x, z, scale = 1.0) {
  // 建立聖誕樹群組
  const treeGroup = new THREE.Group();

  // 1. 圓柱體樹幹
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 1.4, 8);
  // 樹幹材質
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  // 樹幹網格
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  // 設定樹幹位置
  trunk.position.y = 0.7;
  // 投射與接收陰影
  trunk.castShadow = true;
  // 接收陰影
  trunk.receiveShadow = true;
  // 加入聖誕樹群組
  treeGroup.add(trunk);

  // 深綠色樹冠材質
  const darkGreenMat = new THREE.MeshStandardMaterial({ color: 0x14532d, flatShading: true, roughness: 0.8 });
  // 紅色彩帶裝飾材質
  const redRibbonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  // 黃色蝴蝶結材質
  const yellowBowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.25,
    roughness: 0.35
  });

  // 三層深綠色多面體樹冠與紅色彩帶環繞裝飾
  const tiers = [
    // 下層較大樹冠
    { y: 1.95, r: 1.45, h: 1.65, ribbonR: 1.26, ribbonY: 1.85 },
    // 中層樹冠
    { y: 3.1, r: 1.12, h: 1.45, ribbonR: 0.96, ribbonY: 3.0 },
    // 上層樹冠
    { y: 4.05, r: 0.76, h: 1.2, ribbonR: 0.64, ribbonY: 3.98 }
  ];

  // 依序建立深綠色多面體樹冠與紅色彩帶
  tiers.forEach((t) => {
    // 深綠色圓錐/多面體樹冠
    const coneGeo = new THREE.CylinderGeometry(t.r * 0.15, t.r, t.h, 8);
    // 樹冠網格
    const cone = new THREE.Mesh(coneGeo, darkGreenMat);
    // 設定高度
    cone.position.y = t.y;
    // 投射與接收陰影
    cone.castShadow = true;
    // 接收陰影
    cone.receiveShadow = true;
    // 加入聖誕樹群組
    treeGroup.add(cone);

    // 紅色彩帶裝飾（環繞樹冠的圓柱彩帶）
    const ribbonGeo = new THREE.CylinderGeometry(t.ribbonR * 1.03, t.ribbonR * 1.06, 0.14, 12);
    // 彩帶網格
    const ribbon = new THREE.Mesh(ribbonGeo, redRibbonMat);
    // 設定彩帶高度
    ribbon.position.y = t.ribbonY;
    // 輕微傾斜讓彩帶有斜繞彩帶感
    ribbon.rotation.z = 0.08;
    // 投射陰影
    ribbon.castShadow = true;
    // 加入聖誕樹群組
    treeGroup.add(ribbon);
  });

  // 樹最頂端加上黃色蝴蝶結
  const bowTopY = 4.78;
  // 建立蝴蝶結群組
  const bowGroup = new THREE.Group();
  // 設定蝴蝶結位置於最頂端
  bowGroup.position.set(0, bowTopY, 0);

  // 蝴蝶結中央圓球結
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), yellowBowMat);
  // 投射陰影
  bowCenter.castShadow = true;
  // 加入蝴蝶結群組
  bowGroup.add(bowCenter);

  // 左右蝴蝶結翼
  [-1, 1].forEach((side) => {
    // 蝴蝶結翼球體
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), yellowBowMat);
    // 壓扁並拉長成蝴蝶結耳
    wing.scale.set(1.25, 0.72, 0.45);
    // 定位於中央結兩側
    wing.position.set(side * 0.24, 0.02, 0);
    // 投射陰影
    wing.castShadow = true;
    // 加入蝴蝶結群組
    bowGroup.add(wing);

    // 蝴蝶結垂帶
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.05), yellowBowMat);
    // 設定垂帶位置
    tail.position.set(side * 0.11, -0.2, 0.04);
    // 微微外張
    tail.rotation.z = side * 0.25;
    // 投射陰影
    tail.castShadow = true;
    // 加入蝴蝶結群組
    bowGroup.add(tail);
  });

  // 加入黃色蝴蝶結至聖誕樹
  treeGroup.add(bowGroup);

  // 套用整體縮放與座標
  treeGroup.scale.set(scale, scale, scale);
  // 設定聖誕樹座標
  treeGroup.position.set(x, 0, z);
  // 加入場景
  scene.add(treeGroup);

  // 加入障礙物清單，玩家不能穿過聖誕樹
  obstacles.push({ x, z, radius: 1.35 * scale });
}

// 建立可愛的購物商圈市集攤位（方塊櫃檯＋圓柱支架＋遮陽棚＋彩色商品球/方塊）
function createMarketStall(x, z, rotationY, canopyColor, goodsColor) {
  // 建立攤位群組
  const stallGroup = new THREE.Group();

  // 木質櫃檯材質
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 });
  // 支架材質
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  // 遮陽棚材質
  const canopyMat = new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.65 });
  // 商品材質
  const goodsMat = new THREE.MeshStandardMaterial({ color: goodsColor, roughness: 0.5 });

  // 攤位櫃檯主體（方塊）
  const counterGeo = new THREE.BoxGeometry(2.6, 0.95, 1.3);
  // 櫃檯網格
  const counter = new THREE.Mesh(counterGeo, counterMat);
  // 設定櫃檯位置
  counter.position.set(0, 0.475, 0);
  // 投射與接收陰影
  counter.castShadow = true;
  // 接收陰影
  counter.receiveShadow = true;
  // 加入攤位群組
  stallGroup.add(counter);

  // 四根圓柱支柱撐起遮陽棚
  [-1.18, 1.18].forEach((px) => {
    // 前後兩排圓柱支柱
    [-0.55, 0.55].forEach((pz) => {
      // 支柱圓柱幾何體
      const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.35, 8);
      // 支柱網格
      const post = new THREE.Mesh(postGeo, frameMat);
      // 設定支柱位置
      post.position.set(px, 1.175, pz);
      // 投射陰影
      post.castShadow = true;
      // 加入攤位群組
      stallGroup.add(post);
    });
  });

  // 可愛市集遮陽棚頂蓋（微傾斜方塊）
  const canopyGeo = new THREE.BoxGeometry(2.85, 0.16, 1.65);
  // 遮陽棚網格
  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  // 設定遮陽棚高度
  canopy.position.set(0, 2.38, 0.05);
  // 微向前傾斜增加市集感
  canopy.rotation.x = 0.12;
  // 投射陰影
  canopy.castShadow = true;
  // 加入攤位群組
  stallGroup.add(canopy);

  // 攤位頂部可愛招牌球飾
  const topperGeo = new THREE.SphereGeometry(0.24, 12, 12);
  // 招牌球飾網格
  const topper = new THREE.Mesh(topperGeo, goodsMat);
  // 設定頂飾位置
  topper.position.set(0, 2.68, 0.1);
  // 投射陰影
  topper.castShadow = true;
  // 加入攤位群組
  stallGroup.add(topper);

  // 在櫃檯上擺放可愛商品（球體與小方塊）
  for (let i = -1; i <= 1; i++) {
    // 商品球體
    const itemSphere = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), goodsMat);
    // 設定商品球位置
    itemSphere.position.set(i * 0.72, 1.12, 0.18);
    // 投射陰影
    itemSphere.castShadow = true;
    // 加入攤位群組
    stallGroup.add(itemSphere);

    // 商品禮盒方塊
    const itemBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.26), canopyMat);
    // 設定禮盒位置
    itemBox.position.set(i * 0.72, 1.06, -0.25);
    // 投射陰影
    itemBox.castShadow = true;
    // 加入攤位群組
    stallGroup.add(itemBox);
  }

  // 設定攤位座標與朝向
  stallGroup.position.set(x, 0, z);
  // 設定旋轉角度
  stallGroup.rotation.y = rotationY;
  // 加入場景
  scene.add(stallGroup);

  // 加入障礙物清單，玩家不能穿過攤位/房屋物件
  obstacles.push({ x, z, radius: 1.55 });
}

// 建立可愛的市集圓形遮陽傘購物桌
function createMarketUmbrellaTable(x, z, umbrellaColor) {
  // 建立遮陽桌群組
  const group = new THREE.Group();

  // 桌面圓柱材質
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  // 傘柱材質
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 });
  // 遮陽傘材質
  const umbrellaMat = new THREE.MeshStandardMaterial({ color: umbrellaColor, roughness: 0.6 });

  // 圓形桌面（扁圓柱）
  const topGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.1, 16);
  // 桌面網格
  const top = new THREE.Mesh(topGeo, tableMat);
  // 設定桌面高度
  top.position.y = 0.78;
  // 投射與接收陰影
  top.castShadow = true;
  // 接收陰影
  top.receiveShadow = true;
  // 加入群組
  group.add(top);

  // 中央傘柱（圓柱）
  const poleGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8);
  // 傘柱網格
  const pole = new THREE.Mesh(poleGeo, poleMat);
  // 設定傘柱高度
  pole.position.y = 1.15;
  // 投射陰影
  pole.castShadow = true;
  // 加入群組
  group.add(pole);

  // 半球形遮陽傘頂
  const domeGeo = new THREE.SphereGeometry(1.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
  // 遮陽傘網格
  const dome = new THREE.Mesh(domeGeo, umbrellaMat);
  // 設定遮陽傘高度
  dome.position.y = 2.05;
  // 投射陰影
  dome.castShadow = true;
  // 加入群組
  group.add(dome);

  // 設定位置並加入場景
  group.position.set(x, 0, z);
  // 加入場景
  scene.add(group);

  // 加入障礙物清單，玩家不穿過物品
  obstacles.push({ x, z, radius: 1.0 });
}

// 在 3 塊方形平台上配置購物商圈市集攤位與遮陽傘桌
function placeMarketStalls() {
  // 第 1 塊平台市集攤位（珊瑚紅遮陽棚＋草莓粉商品）
  createMarketStall(-15.8, -9.8, 0.4, 0xfb7185, 0xf43f5e);
  // 第 1 塊平台遮陽傘桌
  createMarketUmbrellaTable(-10.5, -9.8, 0x38bdf8);

  // 第 2 塊平台市集攤位（天空藍遮陽棚＋檸檬黃商品）
  createMarketStall(-4.5, 10.5, 2.6, 0x38bdf8, 0xfacc15);
  // 第 2 塊平台另一座市集攤位（薰衣草紫遮陽棚＋薄荷綠商品）
  createMarketStall(4.5, 10.5, -2.6, 0xa78bfa, 0x34d399);

  // 第 3 塊平台市集攤位（蜜桃橘遮陽棚＋莓果紫商品）
  createMarketStall(17.2, -8.2, -0.5, 0xfb923c, 0xc084fc);
  // 第 3 塊平台遮陽傘桌
  createMarketUmbrellaTable(11.8, -8.5, 0xf472b6);
}

// 使用圓柱樹幹 ＋ 三顆大小不同的綠色或粉色多面體球體拼出多邊形的樹
function createPolyTree(x, z, isPink, scale = 1.0) {
  // 建立樹的群組
  const treeGroup = new THREE.Group();

  // 1. 圓柱體樹幹
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 1.8, 8);
  // 樹幹材質
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.9 });
  // 樹幹網格
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  // 設定樹幹位置
  trunk.position.y = 0.9;
  // 投射陰影
  trunk.castShadow = true;
  // 接收陰影
  trunk.receiveShadow = true;
  // 加入樹群組
  treeGroup.add(trunk);

  // 依據 isPink 設定粉色或綠色多面體球色系
  const colorMain = isPink ? 0xf472b6 : 0x22c55e;
  // 次要顏色
  const colorSub1 = isPink ? 0xf9a8d4 : 0x4ade80;
  // 第三顆顏色
  const colorSub2 = isPink ? 0xdb2777 : 0x16a34a;

  // 2. 第一顆多面體球（最大）
  const crown1Geo = new THREE.IcosahedronGeometry(1.15, 1);
  // 第一顆材質
  const crown1Mat = new THREE.MeshStandardMaterial({ color: colorMain, flatShading: true, roughness: 0.8 });
  // 第一顆網格
  const crown1 = new THREE.Mesh(crown1Geo, crown1Mat);
  // 設定位置
  crown1.position.set(0, 2.3, 0);
  // 投射與接收陰影
  crown1.castShadow = true;
  // 接收陰影
  crown1.receiveShadow = true;
  // 加入樹群組
  treeGroup.add(crown1);

  // 3. 第二顆多面體球（中型）
  const crown2Geo = new THREE.IcosahedronGeometry(0.85, 1);
  // 第二顆材質
  const crown2Mat = new THREE.MeshStandardMaterial({ color: colorSub1, flatShading: true, roughness: 0.8 });
  // 第二顆網格
  const crown2 = new THREE.Mesh(crown2Geo, crown2Mat);
  // 設定位置
  crown2.position.set(0.65, 2.85, 0.35);
  // 投射與接收陰影
  crown2.castShadow = true;
  // 接收陰影
  crown2.receiveShadow = true;
  // 加入樹群組
  treeGroup.add(crown2);

  // 4. 第三顆多面體球（較小）
  const crown3Geo = new THREE.IcosahedronGeometry(0.72, 1);
  // 第三顆材質
  const crown3Mat = new THREE.MeshStandardMaterial({ color: colorSub2, flatShading: true, roughness: 0.8 });
  // 第三顆網格
  const crown3 = new THREE.Mesh(crown3Geo, crown3Mat);
  // 設定位置
  crown3.position.set(-0.6, 2.1, -0.4);
  // 投射與接收陰影
  crown3.castShadow = true;
  // 接收陰影
  crown3.receiveShadow = true;
  // 加入樹群組
  treeGroup.add(crown3);

  // 套用整體縮放
  treeGroup.scale.set(scale, scale, scale);
  // 設定座標
  treeGroup.position.set(x, 0, z);
  // 加入場景
  scene.add(treeGroup);

  // 加入障礙物清單，玩家不穿過樹
  obstacles.push({ x, z, radius: 1.05 * scale });
}

// 在 3 塊方形平台上配置綠色與粉色的多邊形樹
function placeTreesOnPlatforms() {
  // 第 1 塊平台綠色樹
  createPolyTree(-17.8, -5.2, false, 1.05);
  // 第 1 塊平台粉色樹
  createPolyTree(-10.2, -11.5, true, 0.95);

  // 第 2 塊平台綠色樹
  createPolyTree(-5.6, 5.2, false, 0.9);
  // 第 2 塊平台粉色樹
  createPolyTree(5.8, 5.5, true, 1.0);

  // 第 3 塊平台粉色樹
  createPolyTree(18.8, -3.5, true, 1.1);
  // 第 3 塊平台綠色樹
  createPolyTree(11.5, -10.5, false, 0.95);
}

// 使用方塊與圓柱拼出長椅
function createBench(x, z, rotationY) {
  // 建立長椅群組
  const benchGroup = new THREE.Group();

  // 木質椅面材質
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
  // 椅腳材質
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

  // 椅面方塊
  const seatGeo = new THREE.BoxGeometry(2.0, 0.12, 0.65);
  // 椅面網格
  const seat = new THREE.Mesh(seatGeo, woodMat);
  // 設定高度
  seat.position.set(0, 0.48, 0);
  // 投射與接收陰影
  seat.castShadow = true;
  // 接收陰影
  seat.receiveShadow = true;
  // 加入群組
  benchGroup.add(seat);

  // 椅背方塊
  const backGeo = new THREE.BoxGeometry(2.0, 0.52, 0.1);
  // 椅背網格
  const back = new THREE.Mesh(backGeo, woodMat);
  // 設定位置
  back.position.set(0, 0.78, -0.28);
  // 微傾斜角度
  back.rotation.x = -0.18;
  // 投射陰影
  back.castShadow = true;
  // 加入群組
  benchGroup.add(back);

  // 四支圓柱椅腳
  [-0.8, 0.8].forEach((lx) => {
    // 前後圓柱腳
    [-0.22, 0.22].forEach((lz) => {
      // 椅腳圓柱幾何體
      const legGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.48, 8);
      // 椅腳網格
      const leg = new THREE.Mesh(legGeo, legMat);
      // 設定位置
      leg.position.set(lx, 0.24, lz);
      // 投射陰影
      leg.castShadow = true;
      // 加入群組
      benchGroup.add(leg);
    });
  });

  // 設定位置與旋轉並加入場景
  benchGroup.position.set(x, 0, z);
  // 設定旋轉角度
  benchGroup.rotation.y = rotationY;
  // 加入場景
  scene.add(benchGroup);

  // 加入障礙物清單，玩家不穿過長椅
  obstacles.push({ x, z, radius: 0.95 });
}

// 使用圓柱與球體拼出路燈
function createStreetLamp(x, z) {
  // 建立路燈群組
  const lampGroup = new THREE.Group();

  // 金屬燈柱材質
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 });
  // 發光燈泡球體材質
  const bulbMat = new THREE.MeshStandardMaterial({
    // 暖黃色
    color: 0xfef08a,
    // 自發光色碼
    emissive: 0xfde047,
    // 發光強度
    emissiveIntensity: 0.85,
    // 粗糙度
    roughness: 0.2
  });

  // 圓柱底座
  const baseGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.35, 10);
  // 底座網格
  const base = new THREE.Mesh(baseGeo, poleMat);
  // 設定位置
  base.position.y = 0.175;
  // 投射陰影
  base.castShadow = true;
  // 加入群組
  lampGroup.add(base);

  // 圓柱燈桿
  const poleGeo = new THREE.CylinderGeometry(0.07, 0.1, 3.6, 10);
  // 燈桿網格
  const pole = new THREE.Mesh(poleGeo, poleMat);
  // 設定位置
  pole.position.y = 1.95;
  // 投射陰影
  pole.castShadow = true;
  // 加入群組
  lampGroup.add(pole);

  // 頂部圓柱燈罩
  const capGeo = new THREE.CylinderGeometry(0.12, 0.38, 0.22, 12);
  // 燈罩網格
  const cap = new THREE.Mesh(capGeo, poleMat);
  // 設定位置
  cap.position.y = 4.05;
  // 投射陰影
  cap.castShadow = true;
  // 加入群組
  lampGroup.add(cap);

  // 燈泡球體
  const bulbGeo = new THREE.SphereGeometry(0.26, 14, 14);
  // 燈泡網格
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  // 設定位置
  bulb.position.y = 3.82;
  // 加入群組
  lampGroup.add(bulb);

  // 設定位置並加入場景
  lampGroup.position.set(x, 0, z);
  // 加入場景
  scene.add(lampGroup);

  // 加入障礙物清單，玩家不穿過路燈
  obstacles.push({ x, z, radius: 0.55 });
}

// 在 3 塊方形平台上配置長椅與路燈
function placeBenchesAndLamps() {
  // 第 1 塊平台長椅與路燈
  createBench(-13.2, -11.5, 0);
  // 第 1 塊平台路燈
  createStreetLamp(-17.8, -8.5);

  // 第 2 塊平台兩座長椅與路燈
  createBench(-2.6, 12.2, Math.PI);
  // 第 2 塊平台右側長椅
  createBench(2.6, 12.2, Math.PI);
  // 第 2 塊平台路燈
  createStreetLamp(5.8, 8.8);

  // 第 3 塊平台長椅與路燈
  createBench(14.5, -10.5, 0);
  // 第 3 塊平台路燈
  createStreetLamp(18.8, -7.2);
}

// 建立空心橘色圓圈網格（未集章狀態）
function createHollowOrangeCircleMesh() {
  // 建立外半徑 0.72、內半徑 0.50 的圓環幾何體（空心橘色圓圈）
  const ringGeo = new THREE.RingGeometry(0.50, 0.72, 32);
  // 旋轉使其平貼地面 XZ 平面
  ringGeo.rotateX(-Math.PI / 2);
  // 亮橘色發光材質
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.4
  });
  // 建立空心圓圈網格
  const mesh = new THREE.Mesh(ringGeo, ringMat);
  // 略高於地面避免閃爍
  mesh.position.y = 0.025;
  // 回傳空心圓圈網格
  return mesh;
}

// 建立實心橘色圓圈網格（答對集章完成狀態）
function createSolidOrangeCircleMesh() {
  // 建立半徑 0.72 的實心圓形幾何體（實心橘色圓圈）
  const circleGeo = new THREE.CircleGeometry(0.72, 32);
  // 旋轉使其平貼地面 XZ 平面
  circleGeo.rotateX(-Math.PI / 2);
  // 飽滿亮橘色材質
  const circleMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.35
  });
  // 建立實心圓圈網格
  const mesh = new THREE.Mesh(circleGeo, circleMat);
  // 略高於地面避免閃爍
  mesh.position.y = 0.025;
  // 回傳實心圓圈網格
  return mesh;
}

// 在地圖上建立 5 個集章考題點（有關聖誕節的英文單字 4 選 1 選擇題）
function setupChristmasQuizStamps() {
  // 定義 5 個聖誕節英文單字考題與平台安全座標
  const quizConfigs = [
    {
      // 第 1 個集章點（中央廣場左側）
      x: -3.2,
      z: 4.5,
      question: '題目 1：聖誕節的「馴鹿」英文單字是哪一個？',
      options: ['A. Reindeer', 'B. Pumpkin', 'C. Turkey', 'D. Rabbit'],
      correctIndex: 0
    },
    {
      // 第 2 個集章點（中央廣場右側）
      x: 3.2,
      z: 4.5,
      question: '題目 2：「雪橇」的英文單字是哪一個？',
      options: ['A. Bicycle', 'B. Sleigh', 'C. Boat', 'D. Train'],
      correctIndex: 1
    },
    {
      // 第 3 個集章點（左後方平台中央）
      x: -13.0,
      z: -4.2,
      question: '題目 3：掛在壁爐邊的「聖誕襪」英文是？',
      options: ['A. Glove', 'B. Scarf', 'C. Stocking', 'D. Hat'],
      correctIndex: 2
    },
    {
      // 第 4 個集章點（右後方平台中央）
      x: 14.5,
      z: -3.5,
      question: '題目 4：聖誕樹上的「裝飾品」英文單字是？',
      options: ['A. Pillow', 'B. Spoon', 'C. Eraser', 'D. Ornament'],
      correctIndex: 3
    },
    {
      // 第 5 個集章點（中央廣場前方）
      x: 0.0,
      z: 2.8,
      question: '題目 5：「薑餅人」的英文單字是哪一個？',
      options: ['A. Gingerbread', 'B. Pancake', 'C. Dumpling', 'D. Sandwich'],
      correctIndex: 0
    }
  ];

  // 依序建立 5 個集章點物件並加入場景
  quizConfigs.forEach((cfg, index) => {
    // 建立集章點群組
    const group = new THREE.Group();
    // 設定集章點世界座標
    group.position.set(cfg.x, 0, cfg.z);

    // 初始建立空心橘色圓圈
    const circleMesh = createHollowOrangeCircleMesh();
    // 加入群組
    group.add(circleMesh);

    // 加入場景
    scene.add(group);

    // 推入 stampPoints 陣列
    stampPoints.push({
      id: index,
      x: cfg.x,
      z: cfg.z,
      question: cfg.question,
      options: cfg.options,
      correctIndex: cfg.correctIndex,
      completed: false,
      group,
      circleMesh
    });
  });
}

// 當玩家答對集章點考題時，將原本空心的橘色圓圈替換為實心的橘色圓圈
function markStampCompleted(stampIndex) {
  // 取得對應集章點
  const sp = stampPoints[stampIndex];
  // 若不存在或已完成則略過
  if (!sp || sp.completed) return;

  // 標記該集章點已完成
  sp.completed = true;

  // 從群組移除原本的空心橘色圓圈
  if (sp.circleMesh) {
    // 移除舊圓圈
    sp.group.remove(sp.circleMesh);
  }

  // 在原本地點上畫上實心的橘色圓圈
  const solidCircle = createSolidOrangeCircleMesh();
  // 加入集章點群組
  sp.group.add(solidCircle);
  // 更新參考
  sp.circleMesh = solidCircle;
}

// 檢查玩家是否走到尚未完成的集章點附近，若靠近則觸發考題彈窗
function checkPlayerStampTrigger() {
  // 若玩家不存在或目前正在作答中，不重複觸發
  if (!player || !player.mesh || activeQuizIndex !== -1) return;

  // 玩家目前位置
  const px = player.mesh.position.x;
  // 玩家 Z 座標
  const pz = player.mesh.position.z;

  // 走訪 5 個集章點
  for (let i = 0; i < stampPoints.length; i++) {
    // 取出集章點
    const sp = stampPoints[i];
    // 若該集章點已完成則略過
    if (sp.completed) continue;

    // 計算玩家與集章點中心距離
    const dist = Math.hypot(px - sp.x, pz - sp.z);
    // 若玩家踩入空心橘色圓圈範圍內（半徑 0.9）且不在冷卻期
    if (dist <= 0.9 && i !== cooldownStampIndex) {
      // 停止玩家自動移動並開啟該題聖誕英文選擇題
      player.targetPos = null;
      // 設定目前正在作答的集章點索引
      activeQuizIndex = i;
      // 清除答錯標記
      quizWrongAttempt = false;
      // 結束檢查
      return;
    } else if (dist > 1.2 && i === cooldownStampIndex) {
      // 玩家離開該集章點範圍後解除冷卻
      cooldownStampIndex = -1;
    }
  }
}

// 建立可設定軸向 pivot 樞紐的膠囊肢體物件（方便以肩膀或髖關節為中心擺動）
function createLimbCapsule(radius, length, material, pivotAtTop = true) {
  // 建立樞紐群組
  const pivotGroup = new THREE.Group();
  // 建立膠囊中段圓柱
  const cylGeo = new THREE.CylinderGeometry(radius, radius, length, 10);
  // 膠囊圓柱網格
  const cylMesh = new THREE.Mesh(cylGeo, material);
  // 若樞紐在頂端，膠囊中心往下偏移 length / 2
  const centerY = pivotAtTop ? -length / 2 : 0;
  // 設定圓柱位置
  cylMesh.position.y = centerY;
  // 投射陰影
  cylMesh.castShadow = true;
  // 加入樞紐群組
  pivotGroup.add(cylMesh);

  // 建立頂端半球
  const topSphereGeo = new THREE.SphereGeometry(radius, 10, 8);
  // 頂端半球網格
  const topSphere = new THREE.Mesh(topSphereGeo, material);
  // 設定頂端半球位置
  topSphere.position.y = centerY + length / 2;
  // 投射陰影
  topSphere.castShadow = true;
  // 加入樞紐群組
  pivotGroup.add(topSphere);

  // 建立底端半球
  const botSphereGeo = new THREE.SphereGeometry(radius, 10, 8);
  // 底端半球網格
  const botSphere = new THREE.Mesh(botSphereGeo, material);
  // 設定底端半球位置
  botSphere.position.y = centerY - length / 2;
  // 投射陰影
  botSphere.castShadow = true;
  // 加入樞紐群組
  pivotGroup.add(botSphere);

  // 回傳樞紐群組
  return pivotGroup;
}

// 建立可愛的步行/玩家角色（球當頭、膠囊當身體與手腳，頭身比約 1:1.5 超大頭，支援帽子、背包、寵物）
function createCuteWalkerCharacter(config) {
  // 建立角色整體群組
  const rootGroup = new THREE.Group();

  // 膚色材質
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.6 });
  // 上衣顏色材質
  const shirtMat = new THREE.MeshStandardMaterial({ color: config.shirtColor, roughness: 0.65 });
  // 頭髮顏色材質
  const hairMat = new THREE.MeshStandardMaterial({ color: config.hairColor, roughness: 0.7 });
  // 褲子顏色材質
  const pantsMat = new THREE.MeshStandardMaterial({ color: config.pantsColor || 0x334155, roughness: 0.8 });

  // 腿部總高度約 0.42，身體膠囊總高約 0.66，頭部球半徑 0.34（直徑 0.68），頭身比約 1 : 1.5
  const legTotalH = 0.42;
  // 身體膠囊半徑
  const bodyRadius = 0.21;
  // 身體中段圓柱高
  const bodyCylH = 0.24;
  // 身體膠囊總高
  const bodyTotalH = bodyCylH + bodyRadius * 2;
  // 頭部大球半徑
  const headRadius = 0.34;

  // 建立身體膠囊群組
  const bodyGroup = new THREE.Group();
  // 身體圓柱
  const bodyCyl = new THREE.Mesh(new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyCylH, 12), shirtMat);
  // 設定身體圓柱高度
  bodyCyl.position.y = legTotalH + bodyTotalH / 2;
  // 投射陰影
  bodyCyl.castShadow = true;
  // 加入身體群組
  bodyGroup.add(bodyCyl);

  // 身體頂端球蓋
  const bodyTop = new THREE.Mesh(new THREE.SphereGeometry(bodyRadius, 12, 10), shirtMat);
  // 設定位置
  bodyTop.position.y = legTotalH + bodyTotalH - bodyRadius * 0.2;
  // 投射陰影
  bodyTop.castShadow = true;
  // 加入身體群組
  bodyGroup.add(bodyTop);

  // 身體底端球蓋
  const bodyBot = new THREE.Mesh(new THREE.SphereGeometry(bodyRadius, 12, 10), shirtMat);
  // 設定位置
  bodyBot.position.y = legTotalH + bodyRadius * 0.2;
  // 投射陰影
  bodyBot.castShadow = true;
  // 加入身體群組
  bodyGroup.add(bodyBot);

  // 頭部大球體（放在身體上方）
  const headY = legTotalH + bodyTotalH + headRadius * 0.72;
  // 頭部球體幾何體
  const headGeo = new THREE.SphereGeometry(headRadius, 16, 16);
  // 頭部球體網格
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  // 設定大頭位置
  headMesh.position.set(0, headY, 0.03);
  // 投射陰影
  headMesh.castShadow = true;
  // 加入身體群組
  bodyGroup.add(headMesh);

  // 可愛頭髮球帽/髮冠
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 1.04, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  // 設定髮帽位置
  hairCap.position.set(0, headY + 0.02, 0.01);
  // 微後傾露出可愛大臉
  hairCap.rotation.x = -0.22;
  // 投射陰影
  hairCap.castShadow = true;
  // 加入身體群組
  bodyGroup.add(hairCap);

  // 兩側可愛髮球
  [-1, 1].forEach((side) => {
    // 髮球幾何體
    const puffGeo = new THREE.SphereGeometry(0.11, 10, 10);
    // 髮球網格
    const puff = new THREE.Mesh(puffGeo, hairMat);
    // 設定髮球位置
    puff.position.set(side * (headRadius * 0.92), headY + 0.08, 0.01);
    // 投射陰影
    puff.castShadow = true;
    // 加入身體群組
    bodyGroup.add(puff);
  });

  // 若有戴帽子，在頭頂加上可愛帽子
  if (config.hasHat) {
    // 帽子材質
    const hatMat = new THREE.MeshStandardMaterial({ color: config.hatColor || 0xfef08a, roughness: 0.55 });
    // 帽子頂球材質
    const pomMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    // 帽子圓柱帽冠
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.2, 14), hatMat);
    // 設定帽冠位置
    hatCrown.position.set(0, headY + headRadius * 0.92, 0.03);
    // 投射陰影
    hatCrown.castShadow = true;
    // 加入身體群組
    bodyGroup.add(hatCrown);

    // 帽子帽簷
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 16), hatMat);
    // 設定帽簷位置
    hatBrim.position.set(0, headY + headRadius * 0.82, 0.04);
    // 投射陰影
    hatBrim.castShadow = true;
    // 加入身體群組
    bodyGroup.add(hatBrim);

    // 帽子頂端小球
    const hatPom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), pomMat);
    // 設定帽頂小球位置
    hatPom.position.set(0, headY + headRadius * 1.24, 0.03);
    // 加入身體群組
    bodyGroup.add(hatPom);
  }

  // 兩顆可愛眼睛球體
  [-0.11, 0.11].forEach((eyeX) => {
    // 眼睛材質
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
    // 眼睛球體
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
    // 設定眼睛在頭部前方位置
    eye.position.set(eyeX, headY - 0.02, 0.03 + headRadius * 0.94);
    // 加入身體群組
    bodyGroup.add(eye);
  });

  // 若有背背包，在身體後方加上可愛小背包
  if (config.hasBackpack) {
    // 背包材質
    const bagMat = new THREE.MeshStandardMaterial({ color: config.backpackColor || 0xf97316, roughness: 0.65 });
    // 背包方塊
    const bagBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.18), bagMat);
    // 設定背包位置於背後
    bagBox.position.set(0, legTotalH + bodyTotalH * 0.56, -bodyRadius - 0.07);
    // 投射陰影
    bagBox.castShadow = true;
    // 加入身體群組
    bodyGroup.add(bagBox);
  }

  // 肩膀高度
  const shoulderY = legTotalH + bodyTotalH - 0.08;
  // 膠囊手臂半徑
  const armRadius = 0.075;
  // 手臂長度
  const armLen = 0.24;

  // 左手膠囊樞紐
  const leftArmPivot = createLimbCapsule(armRadius, armLen, shirtMat, true);
  // 設定左肩位置
  leftArmPivot.position.set(-(bodyRadius + armRadius * 0.6), shoulderY, 0);
  // 加入身體群組
  bodyGroup.add(leftArmPivot);

  // 右手膠囊樞紐
  const rightArmPivot = createLimbCapsule(armRadius, armLen, shirtMat, true);
  // 設定右肩位置
  rightArmPivot.position.set(bodyRadius + armRadius * 0.6, shoulderY, 0);
  // 加入身體群組
  bodyGroup.add(rightArmPivot);

  // 加入身體群組至角色根群組
  rootGroup.add(bodyGroup);

  // 膠囊雙腿尺寸
  const legRadius = 0.085;
  // 腿長
  const legLen = 0.24;
  // 髖關節高度
  const hipY = legTotalH;

  // 左腳膠囊樞紐
  const leftLegPivot = createLimbCapsule(legRadius, legLen, pantsMat, true);
  // 設定左髖位置
  leftLegPivot.position.set(-0.11, hipY, 0);
  // 加入角色根群組
  rootGroup.add(leftLegPivot);

  // 右腳膠囊樞紐
  const rightLegPivot = createLimbCapsule(legRadius, legLen, pantsMat, true);
  // 設定右髖位置
  rightLegPivot.position.set(0.11, hipY, 0);
  // 加入角色根群組
  rootGroup.add(rightLegPivot);

  // 若有帶著寵物，建立一隻跟隨在旁的可愛小寵物
  let petGroup = null;
  // 明確建立寵物腿部陣列
  const petLegs = [];
  // 判斷是否帶寵物
  if (config.hasPet) {
    // 建立寵物群組
    petGroup = new THREE.Group();
    // 寵物材質
    const petMat = new THREE.MeshStandardMaterial({ color: config.petColor || 0xfbbf24, roughness: 0.7 });
    // 寵物膠囊身體
    const petBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 10), petMat);
    // 橫放寵物身體
    petBody.rotation.x = Math.PI / 2;
    // 設定高度
    petBody.position.set(0, 0.18, 0);
    // 投射陰影
    petBody.castShadow = true;
    // 加入寵物群組
    petGroup.add(petBody);

    // 寵物球形大頭
    const petHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), petMat);
    // 設定寵物頭位置
    petHead.position.set(0, 0.28, 0.15);
    // 投射陰影
    petHead.castShadow = true;
    // 加入寵物群組
    petGroup.add(petHead);

    // 寵物四隻小膠囊腿
    [[-0.08, 0.09], [0.08, 0.09], [-0.08, -0.09], [0.08, -0.09]].forEach(([px, pz]) => {
      // 小腿膠囊
      const pLeg = createLimbCapsule(0.035, 0.09, petMat, true);
      // 設定腿位置
      pLeg.position.set(px, 0.12, pz);
      // 加入寵物群組
      petGroup.add(pLeg);
      // 存入 petLegs 陣列做動畫
      petLegs.push(pLeg);
    });

    // 將寵物群組加入世界場景並獨立跟隨
    scene.add(petGroup);
  }

  // 儲存關節參考與動畫相位
  rootGroup.userData = {
    bodyGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    petGroup,
    petLegs,
    phase: Math.random() * Math.PI * 2
  };

  // 回傳步行/玩家角色群組
  return rootGroup;
}

// 建立坐在 bike 上的可愛公仔騎士
function createCuteCyclistCharacter(config) {
  // 建立騎士與腳踏車整體群組
  const rootGroup = new THREE.Group();

  // 外套/上衣材質
  const shirtMat = new THREE.MeshStandardMaterial({ color: config.shirtColor, roughness: 0.65 });
  // 頭髮材質
  const hairMat = new THREE.MeshStandardMaterial({ color: config.hairColor, roughness: 0.7 });
  // 褲子材質
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  // 腳踏車車架材質
  const bikeMat = new THREE.MeshStandardMaterial({ color: config.bikeColor || 0xef4444, roughness: 0.45 });
  // 輪胎材質
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  // 公仔頭部材質
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.6 });

  // 1. 建立腳踏車
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16);
  // 旋轉輪胎使其直立滾動
  wheelGeo.rotateZ(Math.PI / 2);

  // 前輪網格
  const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
  // 前輪位置
  frontWheel.position.set(0, 0.32, 0.56);
  // 投射陰影
  frontWheel.castShadow = true;
  // 加入整體群組
  rootGroup.add(frontWheel);

  // 後輪網格
  const backWheel = new THREE.Mesh(wheelGeo, tireMat);
  // 後輪位置
  backWheel.position.set(0, 0.32, -0.56);
  // 投射陰影
  backWheel.castShadow = true;
  // 加入整體群組
  rootGroup.add(backWheel);

  // 中央踏板軸心
  const crankCenter = new THREE.Vector3(0, 0.34, 0.02);
  // 踏板軸心圓柱
  const crankAxle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.34, 10).rotateZ(Math.PI / 2),
    tireMat
  );
  // 設定位置
  crankAxle.position.copy(crankCenter);
  // 加入整體群組
  rootGroup.add(crankAxle);

  // 車架主樑
  const frameMain = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.05), bikeMat);
  // 設定位置
  frameMain.position.set(0, 0.46, 0.02);
  // 投射陰影
  frameMain.castShadow = true;
  // 加入整體群組
  rootGroup.add(frameMain);

  // 座管
  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8), bikeMat);
  // 設定位置
  seatPost.position.set(0, 0.54, -0.14);
  // 加入整體群組
  rootGroup.add(seatPost);

  // 腳踏車座墊
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.3), tireMat);
  // 設定位置
  saddle.position.set(0, 0.66, -0.14);
  // 投射陰影
  saddle.castShadow = true;
  // 加入整體群組
  rootGroup.add(saddle);

  // 龍頭立柱
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 8), bikeMat);
  // 設定位置
  stem.position.set(0, 0.68, 0.44);
  // 投射陰影
  stem.castShadow = true;
  // 加入整體群組
  rootGroup.add(stem);

  // 車把手橫桿
  const handlebar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.56, 10).rotateZ(Math.PI / 2),
    tireMat
  );
  // 設定位置
  handlebar.position.set(0, 0.92, 0.44);
  // 投射陰影
  handlebar.castShadow = true;
  // 加入整體群組
  rootGroup.add(handlebar);

  // 2. 建立坐在 bike 上的可愛公仔
  const bodyRadius = 0.2;
  // 身體膠囊圓柱高
  const bodyCylH = 0.22;
  // 身體膠囊總高
  const bodyTotalH = bodyCylH + bodyRadius * 2;
  // 頭部大球半徑
  const headRadius = 0.33;

  // 公仔坐姿群組
  const riderGroup = new THREE.Group();
  // 設定公仔坐姿位置
  riderGroup.position.set(0, 0.70, -0.14);
  // 身體微微前傾
  riderGroup.rotation.x = 0.24;

  // 公仔膠囊身體
  const rBodyCyl = new THREE.Mesh(new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyCylH, 12), shirtMat);
  // 設定高度
  rBodyCyl.position.y = bodyTotalH / 2;
  // 投射陰影
  rBodyCyl.castShadow = true;
  // 加入坐姿群組
  riderGroup.add(rBodyCyl);

  // 身體上球蓋
  const rBodyTop = new THREE.Mesh(new THREE.SphereGeometry(bodyRadius, 12, 10), shirtMat);
  // 設定位置
  rBodyTop.position.y = bodyTotalH - bodyRadius * 0.2;
  // 投射陰影
  rBodyTop.castShadow = true;
  // 加入坐姿群組
  riderGroup.add(rBodyTop);

  // 身體下球蓋
  const rBodyBot = new THREE.Mesh(new THREE.SphereGeometry(bodyRadius, 12, 10), shirtMat);
  // 設定位置
  rBodyBot.position.y = bodyRadius * 0.2;
  // 投射陰影
  rBodyBot.castShadow = true;
  // 加入坐姿群組
  riderGroup.add(rBodyBot);

  // 公仔球形大頭
  const rHeadY = bodyTotalH + headRadius * 0.72;
  // 頭部球體
  const rHead = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 16, 16), skinMat);
  // 設定大頭位置
  rHead.position.set(0, rHeadY, 0.04);
  // 投射陰影
  rHead.castShadow = true;
  // 加入坐姿群組
  riderGroup.add(rHead);

  // 公仔頭髮球帽
  const rHair = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 1.04, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  // 設定頭髮位置
  rHair.position.set(0, rHeadY + 0.02, 0.02);
  // 微後傾
  rHair.rotation.x = -0.2;
  // 投射陰影
  rHair.castShadow = true;
  // 加入坐姿群組
  riderGroup.add(rHair);

  // 公仔雙眼
  [-0.1, 0.1].forEach((ex) => {
    // 眼睛材質
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
    // 眼睛球體
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat);
    // 設定眼睛位置
    eye.position.set(ex, rHeadY - 0.02, 0.04 + headRadius * 0.94);
    // 加入坐姿群組
    riderGroup.add(eye);
  });

  // 雙手往前伸握把手
  const armRadius = 0.07;
  // 手臂長度
  const armLen = 0.34;
  // 肩膀高度
  const shoulderLocalY = bodyTotalH - 0.08;

  // 左手膠囊樞紐
  const leftArmPivot = createLimbCapsule(armRadius, armLen, shirtMat, true);
  // 設定左肩位置
  leftArmPivot.position.set(-(bodyRadius + armRadius * 0.5), shoulderLocalY, 0.02);
  // 往前伸展握住把手
  leftArmPivot.rotation.x = -1.18;
  // 加入坐姿群組
  riderGroup.add(leftArmPivot);

  // 右手膠囊樞紐
  const rightArmPivot = createLimbCapsule(armRadius, armLen, shirtMat, true);
  // 設定右肩位置
  rightArmPivot.position.set(bodyRadius + armRadius * 0.5, shoulderLocalY, 0.02);
  // 往前伸展握住把手
  rightArmPivot.rotation.x = -1.18;
  // 加入坐姿群組
  riderGroup.add(rightArmPivot);

  // 雙腿膠囊樞紐
  const legRadius = 0.08;
  // 腿長
  const legLen = 0.28;
  // 髖關節局部位置
  const hipLocalY = 0.04;

  // 左腿樞紐
  const leftLegPivot = createLimbCapsule(legRadius, legLen, pantsMat, true);
  // 設定左髖位置
  leftLegPivot.position.set(-0.11, hipLocalY, 0);
  // 加入坐姿群組
  riderGroup.add(leftLegPivot);

  // 右腿樞紐
  const rightLegPivot = createLimbCapsule(legRadius, legLen, pantsMat, true);
  // 設定右髖位置
  rightLegPivot.position.set(0.11, hipLocalY, 0);
  // 加入坐姿群組
  riderGroup.add(rightLegPivot);

  // 將坐姿公仔加入整體群組
  rootGroup.add(riderGroup);

  // 儲存動畫所需物件與相位
  rootGroup.userData = {
    frontWheel,
    backWheel,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    riderGroup,
    phase: Math.random() * Math.PI * 2
  };

  // 回傳腳踏車騎士群組
  return rootGroup;
}

// 設定多位走路行人與騎腳踏車路人
function setupPedestriansAndCyclists() {
  // 定義多組點對點移動路徑與角色外觀設定
  const configs = [
    {
      type: 'cyclist',
      shirtColor: 0x0ea5e9,
      hairColor: 0x451a03,
      bikeColor: 0xef4444,
      speed: 3.3,
      points: [
        new THREE.Vector3(-12.5, 0, -5.5),
        new THREE.Vector3(-8.8, 0, -1.5),
        new THREE.Vector3(-4.8, 0, 2.5),
        new THREE.Vector3(0.0, 0, 7.2),
        new THREE.Vector3(5.6, 0, 3.8),
        new THREE.Vector3(9.8, 0, -1.2),
        new THREE.Vector3(14.0, 0, -4.5)
      ]
    },
    {
      type: 'cyclist',
      shirtColor: 0xf97316,
      hairColor: 0x78350f,
      bikeColor: 0x06b6d4,
      speed: 2.8,
      points: [
        new THREE.Vector3(15.0, 0, -6.5),
        new THREE.Vector3(9.8, 0, -1.2),
        new THREE.Vector3(5.6, 0, 3.8),
        new THREE.Vector3(-1.8, 0, 8.2)
      ]
    },
    {
      type: 'walker',
      shirtColor: 0xa855f7,
      hairColor: 0xfacc15,
      pantsColor: 0x1e3a8a,
      hasBackpack: true,
      backpackColor: 0xf43f5e,
      hasPet: true,
      petColor: 0xfbbf24,
      speed: 1.45,
      points: [
        new THREE.Vector3(-13.8, 0, -8.2),
        new THREE.Vector3(-8.8, 0, -1.5),
        new THREE.Vector3(-4.8, 0, 2.5),
        new THREE.Vector3(-2.2, 0, 9.5)
      ]
    },
    {
      type: 'walker',
      shirtColor: 0x10b981,
      hairColor: 0x1f2937,
      pantsColor: 0x374151,
      hasBackpack: false,
      hasPet: true,
      petColor: 0xf472b6,
      speed: 1.35,
      points: [
        new THREE.Vector3(2.8, 0, 9.6),
        new THREE.Vector3(5.6, 0, 3.8),
        new THREE.Vector3(9.8, 0, -1.2),
        new THREE.Vector3(13.8, 0, -7.8)
      ]
    },
    {
      type: 'walker',
      shirtColor: 0xec4899,
      hairColor: 0x881337,
      pantsColor: 0x4338ca,
      hasBackpack: true,
      backpackColor: 0x38bdf8,
      hasPet: false,
      speed: 1.55,
      points: [
        new THREE.Vector3(-3.8, 0, 6.8),
        new THREE.Vector3(0.0, 0, 6.2),
        new THREE.Vector3(3.8, 0, 6.8)
      ]
    }
  ];

  // 建立每個角色物件並推入 pedestrians 陣列
  configs.forEach((cfg) => {
    // 依類型建立騎士或步行角色
    const mesh = cfg.type === 'cyclist'
      ? createCuteCyclistCharacter(cfg)
      : createCuteWalkerCharacter(cfg);

    // 設定初始座標為第 0 個路徑點
    mesh.position.copy(cfg.points[0]);
    // 加入場景
    scene.add(mesh);

    // 若有寵物，將寵物初始放在角色身旁後方
    if (mesh.userData.petGroup) {
      // 設定寵物初始位置
      mesh.userData.petGroup.position.set(cfg.points[0].x + 0.65, 0, cfg.points[0].z - 0.55);
    }

    // 加入控制陣列
    pedestrians.push({
      mesh,
      type: cfg.type,
      speed: cfg.speed,
      points: cfg.points,
      currentTargetIndex: 1,
      direction: 1
    });
  });
}

// 每一幀更新所有路人與騎士的點對點移動與肢體動畫
function updatePedestrians(dt) {
  // 走訪所有動態角色
  pedestrians.forEach((agent) => {
    // 取得目標點座標
    const targetPoint = agent.points[agent.currentTargetIndex];
    // 取得目前位置
    const currentPos = agent.mesh.position;

    // 計算移動向量與剩餘距離
    const moveVec = new THREE.Vector3().subVectors(targetPoint, currentPos);
    // 計算距離
    const dist = moveVec.length();

    // 走到目前目標點附近就切換下一個目標點
    if (dist < 0.15) {
      // 更新目標索引
      agent.currentTargetIndex += agent.direction;
      // 到達終點則折返
      if (agent.currentTargetIndex >= agent.points.length) {
        // 改為反向
        agent.direction = -1;
        // 切換至前一個點
        agent.currentTargetIndex = agent.points.length - 2;
      } else if (agent.currentTargetIndex < 0) {
        // 回到起點則改為正向
        agent.direction = 1;
        // 切換至下一個點
        agent.currentTargetIndex = 1;
      }
      // 結束本幀移動
      return;
    }

    // 正規化移動方向
    moveVec.normalize();
    // 更新位置
    agent.mesh.position.addScaledVector(moveVec, agent.speed * dt);

    // 讓角色朝向移動方向
    const lookTarget = new THREE.Vector3().addVectors(agent.mesh.position, moveVec);
    // 轉向目標方向
    agent.mesh.lookAt(lookTarget);

    // 推進動畫相位
    agent.mesh.userData.phase += dt * agent.speed * 4.2;
    // 取出相位
    const p = agent.mesh.userData.phase;

    if (agent.type === 'walker') {
      // 左右腳正負相反擺動
      const leftLegAngle = Math.sin(p) * 0.58;
      // 右腳與左腳正負相反
      const rightLegAngle = -Math.sin(p) * 0.58;
      // 套用左腳擺動
      agent.mesh.userData.leftLegPivot.rotation.x = leftLegAngle;
      // 套用右腳擺動
      agent.mesh.userData.rightLegPivot.rotation.x = rightLegAngle;

      // 手與同側的腳相反
      agent.mesh.userData.leftArmPivot.rotation.x = -leftLegAngle * 0.95;
      // 右手與右腳相反
      agent.mesh.userData.rightArmPivot.rotation.x = -rightLegAngle * 0.95;

      // 走路時身體輕微上下起伏
      agent.mesh.userData.bodyGroup.position.y = Math.abs(Math.cos(p)) * 0.035;

      // 若有寵物，讓寵物跟隨在側後方並擺動四隻小腿
      if (agent.mesh.userData.petGroup && Array.isArray(agent.mesh.userData.petLegs)) {
        // 計算角色後方與側邊跟隨目標點
        const backOffset = moveVec.clone().multiplyScalar(-0.75);
        // 計算側向偏移向量
        const sideVec = new THREE.Vector3(-moveVec.z, 0, moveVec.x).multiplyScalar(0.55);
        // 寵物跟隨目標點
        const petDesired = agent.mesh.position.clone().add(backOffset).add(sideVec);
        // 平滑靠近跟隨點
        agent.mesh.userData.petGroup.position.lerp(petDesired, Math.min(dt * 5.0, 1.0));
        // 寵物面向角色移動方向
        const petLook = agent.mesh.userData.petGroup.position.clone().add(moveVec);
        // 轉向
        agent.mesh.userData.petGroup.lookAt(petLook);
        // 寵物四隻小腿交替擺動
        agent.mesh.userData.petLegs.forEach((pLeg, idx) => {
          // 確認腿部物件存在再設定旋轉
          if (pLeg) {
            // 奇偶腿反向擺動
            pLeg.rotation.x = Math.sin(p * 1.3 + idx * Math.PI) * 0.45;
          }
        });
      }
    } else if (agent.type === 'cyclist') {
      // 腳踏車前後輪向前滾動
      agent.mesh.userData.frontWheel.rotation.x += dt * agent.speed * 3.2;
      // 後輪同步滾動
      agent.mesh.userData.backWheel.rotation.x += dt * agent.speed * 3.2;

      // 雙手維持往前握住車把手
      agent.mesh.userData.leftArmPivot.rotation.x = -1.18;
      // 右手維持往前握住車把手
      agent.mesh.userData.rightArmPivot.rotation.x = -1.18;

      // 雙腿使用 sin 踩踏板
      agent.mesh.userData.leftLegPivot.rotation.x = -0.55 + Math.sin(p) * 0.45;
      // 右腿使用 sin（反相）踩踏板
      agent.mesh.userData.rightLegPivot.rotation.x = -0.55 + Math.sin(p + Math.PI) * 0.45;

      // 騎車時坐姿公仔隨踩踏微幅起伏
      agent.mesh.userData.riderGroup.position.y = 0.70 + Math.abs(Math.sin(p)) * 0.02;
    }
  });
}

// 依據玩家設定建立玩家角色模型
function spawnPlayerCharacter(playerCfg) {
  // 若已有舊玩家模型，先從場景移除
  if (player && player.mesh) {
    // 移除舊玩家模型
    scene.remove(player.mesh);
    // 若有舊寵物模型也移除
    if (player.mesh.userData && player.mesh.userData.petGroup) {
      // 移除舊寵物
      scene.remove(player.mesh.userData.petGroup);
    }
  }

  // 建立玩家 3D 角色模型
  const mesh = createCuteWalkerCharacter({
    shirtColor: playerCfg.shirtColor,
    hairColor: playerCfg.hairColor,
    pantsColor: 0x1e3a8a,
    hasHat: playerCfg.hasHat,
    hasBackpack: playerCfg.hasBackpack,
    backpackColor: 0xf97316,
    hasPet: playerCfg.hasPet,
    petColor: 0xfbbf24
  });

  // 玩家出生點設於中央廣場平台安全位置
  const startPos = new THREE.Vector3(0.0, 0, 5.8);
  // 設定玩家初始位置
  mesh.position.copy(startPos);
  // 加入場景
  scene.add(mesh);

  // 若有寵物，設定初始跟隨位置
  if (mesh.userData.petGroup) {
    // 設定寵物初始位置
    mesh.userData.petGroup.position.set(startPos.x + 0.65, 0, startPos.z - 0.55);
  }

  // 建立玩家控制狀態物件
  player = {
    mesh,
    speed: 4.5,
    targetPos: null,
    lastMoveVec: new THREE.Vector3(0, 0, 1)
  };
}

// 判斷某個 3D 座標是否在方形平台或橋樑上（不能走水面）
function isWalkableLand(x, z) {
  // 檢查是否在任一塊方形平台內
  for (let i = 0; i < platforms.length; i++) {
    // 取出平台
    const p = platforms[i];
    // 有效可行走半徑
    const pad = Math.max(1.0, p.halfSize - 0.45);
    // 判斷 X 與 Z 是否落在平台內
    if (Math.abs(x - p.x) <= pad && Math.abs(z - p.z) <= pad) {
      // 在平台上，可行走
      return true;
    }
  }

  // 檢查是否在任一座連接橋樑上
  for (let i = 0; i < walkableBridges.length; i++) {
    // 取出橋樑線段
    const b = walkableBridges[i];
    // 計算點 (x, z) 到線段的最短距離
    const dx = b.x2 - b.x1;
    // Z 方向差值
    const dz = b.z2 - b.z1;
    // 線段長度平方
    const lenSq = dx * dx + dz * dz;
    // 投影比例 t
    let t = lenSq > 0 ? ((x - b.x1) * dx + (z - b.z1) * dz) / lenSq : 0;
    // 限制 t 在 [0, 1]
    t = Math.max(0, Math.min(1, t));
    // 最近點座標
    const closestX = b.x1 + t * dx;
    // 最近點 Z 座標
    const closestZ = b.z1 + t * dz;
    // 計算距離
    const dist = Math.hypot(x - closestX, z - closestZ);
    // 若在橋面寬度範圍內，可行走
    if (dist <= b.halfWidth) {
      // 在橋樑上，可行走
      return true;
    }
  }

  // 不在平台也不在橋樑上，即為水面，不可行走
  return false;
}

// 檢查某個 3D 座標是否會穿過樹、人、物品、房屋
function isBlockedByObstacle(x, z, agentRadius = 0.48) {
  // 檢查靜態障礙物
  for (let i = 0; i < obstacles.length; i++) {
    // 取出障礙物
    const obs = obstacles[i];
    // 計算水平距離
    const dist = Math.hypot(x - obs.x, z - obs.z);
    // 若小於兩者半徑和，代表會穿過障礙物
    if (dist < obs.radius + agentRadius) {
      // 發生碰撞阻擋
      return true;
    }
  }

  // 檢查動態路人與騎腳踏車的人
  for (let i = 0; i < pedestrians.length; i++) {
    // 取出路人
    const ped = pedestrians[i];
    // 計算距離
    const dist = Math.hypot(x - ped.mesh.position.x, z - ped.mesh.position.z);
    // 路人碰撞半徑設為 0.65
    if (dist < 0.65 + agentRadius) {
      // 發生碰撞阻擋
      return true;
    }
  }

  // 無碰撞阻擋
  return false;
}

// 讀取鍵盤上下左右（方向鍵與 WASD）並轉為相對於攝影機水平視角的 3D 移動方向
function getKeyboardMoveVector() {
  // 水平輸入
  let inputX = 0;
  // 垂直輸入
  let inputZ = 0;

  // 左方向鍵或 A 鍵
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) inputX -= 1;
  // 右方向鍵或 D 鍵
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) inputX += 1;
  // 上方向鍵或 W 鍵
  if (keyIsDown(UP_ARROW) || keyIsDown(87)) inputZ += 1;
  // 下方向鍵或 S 鍵
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) inputZ -= 1;

  // 若沒有按下任何方向鍵
  if (inputX === 0 && inputZ === 0) return null;

  // 計算攝影機在 XZ 平面的前方單位向量
  const forward = new THREE.Vector3(-Math.sin(cameraAzimuth), 0, -Math.cos(cameraAzimuth)).normalize();
  // 計算攝影機在 XZ 平面的右側單位向量
  const right = new THREE.Vector3(Math.cos(cameraAzimuth), 0, -Math.sin(cameraAzimuth)).normalize();

  // 組合世界 XZ 移動向量
  const moveDir = new THREE.Vector3()
    .addScaledVector(right, inputX)
    .addScaledVector(forward, inputZ);

  // 正規化避免斜向走得更快
  return moveDir.normalize();
}

// 套用走路肢體擺動動畫
function applyWalkingLimbAnimation(mesh, dt, speed) {
  // 推進走路擺動相位
  mesh.userData.phase += dt * speed * 4.2;
  // 取出相位
  const p = mesh.userData.phase;
  // 左右腳正負相反擺動
  const leftLegAngle = Math.sin(p) * 0.58;
  // 右腳與左腳正負相反
  const rightLegAngle = -Math.sin(p) * 0.58;
  // 套用左腳擺動
  mesh.userData.leftLegPivot.rotation.x = leftLegAngle;
  // 套用右腳擺動
  mesh.userData.rightLegPivot.rotation.x = rightLegAngle;
  // 手與同側的腳相反
  mesh.userData.leftArmPivot.rotation.x = -leftLegAngle * 0.95;
  // 右手與右腳相反
  mesh.userData.rightArmPivot.rotation.x = -rightLegAngle * 0.95;
  // 身體輕微起伏
  mesh.userData.bodyGroup.position.y = Math.abs(Math.cos(p)) * 0.035;
}

// 每一幀更新玩家鍵盤/點擊移動，並檢查是否踩到集章考題點
function updatePlayer(dt) {
  // 若尚未進入遊戲或玩家尚未建立則返回
  if (!gameStarted || !player || !player.mesh) return;

  // 若目前正在作答考題彈窗中，暫停角色移動
  if (activeQuizIndex !== -1) return;

  // 取得玩家目前位置
  const curPos = player.mesh.position;
  // 檢查是否正在按鍵盤上下左右
  const kbDir = getKeyboardMoveVector();
  // 記錄本幀是否有移動
  let isMovingThisFrame = false;

  if (kbDir) {
    // 鍵盤控制時取消滑鼠點擊目標
    player.targetPos = null;
    // 計算候選新座標
    const step = player.speed * dt;
    // 候選新 X
    const nextX = curPos.x + kbDir.x * step;
    // 候選新 Z
    const nextZ = curPos.z + kbDir.z * step;

    // 確認新位置不在水面上且不會穿過樹、人、物品、房屋
    if (isWalkableLand(nextX, nextZ) && !isBlockedByObstacle(nextX, nextZ)) {
      // 更新座標
      curPos.x = nextX;
      // 更新 Z 座標
      curPos.z = nextZ;
      // 記錄最後移動方向
      player.lastMoveVec.copy(kbDir);
      // 讓玩家朝向移動方向
      player.mesh.lookAt(curPos.x + kbDir.x, curPos.y, curPos.z + kbDir.z);
      // 套用走路手腳擺動動畫
      applyWalkingLimbAnimation(player.mesh, dt, player.speed);
      // 標記本幀有移動
      isMovingThisFrame = true;
    }
  } else if (player.targetPos) {
    // 滑鼠點擊移動模式
    const toTarget = new THREE.Vector3(
      player.targetPos.x - curPos.x,
      0,
      player.targetPos.z - curPos.z
    );
    // 計算剩餘距離
    const dist = toTarget.length();

    // 若已抵達目標點附近，停止移動
    if (dist < 0.16) {
      // 清除目標點
      player.targetPos = null;
    } else {
      // 正規化移動方向
      toTarget.normalize();
      // 計算本幀位移步長
      const step = Math.min(dist, player.speed * dt);
      // 候選新 X
      const nextX = curPos.x + toTarget.x * step;
      // 候選新 Z
      const nextZ = curPos.z + toTarget.z * step;

      // 確認新位置不是水面且不會穿過障礙物
      if (isWalkableLand(nextX, nextZ) && !isBlockedByObstacle(nextX, nextZ)) {
        // 更新座標
        curPos.x = nextX;
        // 更新 Z 座標
        curPos.z = nextZ;
        // 記錄最後移動方向
        player.lastMoveVec.copy(toTarget);
        // 讓玩家朝向移動方向
        player.mesh.lookAt(curPos.x + toTarget.x, curPos.y, curPos.z + toTarget.z);
        // 套用走路手腳擺動動畫
        applyWalkingLimbAnimation(player.mesh, dt, player.speed);
        // 標記本幀有移動
        isMovingThisFrame = true;
      } else {
        // 遇到水面或障礙物則停止並清除目標點
        player.targetPos = null;
      }
    }
  }

  // 若本幀未移動，手腳與身體平滑回正
  if (!isMovingThisFrame) {
    // 左腳回正
    player.mesh.userData.leftLegPivot.rotation.x *= 0.8;
    // 右腳回正
    player.mesh.userData.rightLegPivot.rotation.x *= 0.8;
    // 左手回正
    player.mesh.userData.leftArmPivot.rotation.x *= 0.8;
    // 右手回正
    player.mesh.userData.rightArmPivot.rotation.x *= 0.8;
    // 身體高度回正
    player.mesh.userData.bodyGroup.position.y *= 0.8;
  }

  // 若玩家有帶寵物，讓寵物平滑跟隨玩家
  if (player.mesh.userData.petGroup && Array.isArray(player.mesh.userData.petLegs)) {
    // 計算玩家後方與側邊跟隨目標點
    const backOffset = player.lastMoveVec.clone().multiplyScalar(-0.72);
    // 側向偏移
    const sideVec = new THREE.Vector3(-player.lastMoveVec.z, 0, player.lastMoveVec.x).multiplyScalar(0.52);
    // 寵物期望座標
    const petDesired = curPos.clone().add(backOffset).add(sideVec);

    // 若寵物期望座標在可行走地面且不撞障礙物才移動
    if (isWalkableLand(petDesired.x, petDesired.z) && !isBlockedByObstacle(petDesired.x, petDesired.z, 0.3)) {
      // 平滑跟隨
      player.mesh.userData.petGroup.position.lerp(petDesired, Math.min(dt * 5.5, 1.0));
    }

    // 寵物面向玩家目前移動方向
    const petLook = player.mesh.userData.petGroup.position.clone().add(player.lastMoveVec);
    // 轉向
    player.mesh.userData.petGroup.lookAt(petLook);

    // 寵物四隻小腿擺動
    player.mesh.userData.petLegs.forEach((pLeg, idx) => {
      // 確認腿部物件存在
      if (pLeg) {
        // 若玩家正在移動則擺動小腿，否則歸零
        pLeg.rotation.x = isMovingThisFrame
          ? Math.sin(player.mesh.userData.phase * 1.3 + idx * Math.PI) * 0.45
          : 0;
      }
    });
  }

  // 檢查是否走入 5 個聖誕英文考題集章點
  checkPlayerStampTrigger();
}