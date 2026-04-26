// import React, { useContext, useEffect, useMemo, useState } from "react";
// import {
//   Dimensions,
//   FlatList,
//   Image,
//   LayoutAnimation,
//   Modal,
//   Platform,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   UIManager,
//   View,
// } from "react-native";
// import { AppContext } from "../../context/AppContext";
// import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
// import {
//   addHistoryRecord,
//   loadBestTime,
//   saveBestTime,
//   LevelType,
// } from "../../utils/asyncStorage";

// type CardType = {
//   id: string;
//   value: string;
//   pairId: number;
//   isMatched: boolean;
//   cardType: "emoji" | "image";
//   uri?: string;
// };

// type RootStackParamList = {
//   Game: {
//     level: LevelType;
//     rows: number;
//     cols: number;
//     playerName?: string;
//   };
// };

// const emojiPool = [
//   "🍬",
//   "🍎",
//   "🍌",
//   "🍓",
//   "🍇",
//   "🍒",
//   "🥝",
//   "🍍",
//   "🥑",
//   "🍉",
//   "🍋",
//   "🍑",
//   "🥭",
//   "🍐",
//   "🍈",
//   "🍊",
//   "🥥",
//   "🫐",
//   "🍅",
//   "🥕",
// ];

// const emojiPool1 = [
//   "🍅",
//   "🥕",
//   "🌽",
//   "🍔",
//   "🍕",
//   "🍩",
//   "🎂",
//   "🍪",
//   "🍰",
//   "🍿",
//   "🍫",
//   "🍭",
//   "🍊",
//   "🥥",
//   "🫐",
//   "🥭",
//   "🍐",
//   "🍈",
//   "🍬",
//   "🍎",
// ];

// const emojiPool2 = [
//   "🚲", // xe đạp
//   "🚂", // tàu hơi nước
//   "🚆", // tàu hỏa
//   "🚊", // tram
//   "✈️", // máy bay
//   "🛬", // hạ cánh
//   "🚁", // trực thăng
//   "🚤", // cano
//   "🚀", // tên lửa
//   "🛸", // UFO
//   "🚚", // xe tải
//   "🚛", // xe container
//   "🚜", // máy kéo
//   "🏍️", // mô tô
//   "🛵", // xe tay ga
//   "🚗", // ô tô
//   "🚕", // taxi
//   "🚙", // SUV
//   "🚌", // xe buýt
//   "🚎", // trolleybus
// ];

// const transportEmojis = [
//   "🚗", // ô tô
//   "🚕", // taxi
//   "🚙", // SUV
//   "🚌", // xe buýt
//   "🚎", // trolleybus
//   "🏎️", // xe đua
//   "🚓", // xe cảnh sát
//   "🚑", // xe cứu thương
//   "🚒", // xe cứu hỏa
//   "🚐", // xe van
//   "🚚", // xe tải
//   "🚛", // xe container
//   "🚜", // máy kéo
//   "🏍️", // mô tô
//   "🛵", // xe tay ga
//   "🛸", // UFO
//   "🚲", // xe đạp
//   "🚂", // tàu hơi nước
//   "🚆", // tàu hỏa
//   "🚊", // tram
// ];
// const foodEmojis = [
//   "🍰", // bánh kem
//   "🎂", // bánh sinh nhật
//   "🧁", // cupcake
//   "🍪", // bánh quy
//   "🍩", // donut
//   "🥧", // bánh pie
//   "🍫", // chocolate
//   "🍬", // kẹo
//   "🍭", // kẹo mút
//   "🍮", // pudding
//   "🍯", // mật ong
//   "🍨", // kem
//   "🍦", // kem ốc quế
//   "🍧", // đá bào
//   "🍡", // bánh dango
//   "🥮", // bánh trung thu
//   "🍞", // bánh mì
//   "🥐", // bánh sừng bò
//   "🥯", // bagel
//   "🥨", // bánh xoắn
//   "🧇", // waffle
//   "🥞", // pancake
// ];
// const foodEmojis2 = [
//   "🥞", // pancake
//   "🧇", // waffle
//   "🥨", // bánh xoắn
//   "🥯", // bagel
//   "🥐", // bánh sừng bò
//   "🍞", // bánh mì
//   "🥮", // bánh trung thu
//   "🍡", // bánh dango
//   "🍧", // đá bào
//   "🍦", // kem ốc quế
//   "🍨", // kem
//   "🍯", // mật ong
//   "🍮", // pudding
//   "🍭", // kẹo mút
//   "🍬", // kẹo
//   "🍫", // chocolate
//   "🥧", // bánh pie
//   "🍩", // donut
//   "🍪", // bánh quy
//   "🧁", // cupcake
//   "🎂", // bánh sinh nhật
//   "🍰", // bánh kem
// ];

// const animalEmojis = [
//   "🐶", // chó
//   "🐱", // mèo
//   "🐭", // chuột
//   "🐹", // hamster
//   "🐰", // thỏ
//   "🦊", // cáo
//   "🐻", // gấu
//   "🐼", // gấu trúc
//   "🐨", // koala
//   "🐯", // hổ
//   "🦁", // sư tử
//   "🐮", // bò
//   "🐷", // heo
//   "🐸", // ếch
//   "🐵", // khỉ
//   "🦓", // ngựa vằn
//   "🦒", // hươu cao cổ
//   "🐘", // voi
//   "🐦", // chim
// ];
// const animalEmojis2 = [
//   "🐤", // gà con
//   "🐔", // gà
//   "🦆", // vịt
//   "🦅", // đại bàng
//   "🦉", // cú
//   "🐟", // cá
//   "🐠", // cá nhiệt đới
//   "🐡", // cá nóc
//   "🦈", // cá mập
//   "🐬", // cá heo
//   "🐳", // cá voi
//   "🦀", // cua
//   "🦑", // mực
//   "🐙", // bạch tuộc
//   "🐢", // rùa
//   "🐝", // ong
//   "🦋", // bướm
//   "🐞", // bọ rùa
//   "🐜", // kiến
// ];

// const emojiCollections = [emojiPool, emojiPool1, emojiPool2, transportEmojis, foodEmojis, animalEmojis];

// if (
//   Platform.OS === "android" &&
//   UIManager.setLayoutAnimationEnabledExperimental
// ) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// const imagePool = [
//   "https://images.unsplash.com/photo-1551963831-b3b1ca40c98e?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1522770179533-24471fcdba45?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1444418776041-9c7e33cc5a9c?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1533827432537-70133748f5c8?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1516802273409-68526ee1bdd6?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1518756131217-31eb79b20e8f?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1593177604139-d409a4777cef?auto=format&fit=crop&w=200&q=80",
//   "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&w=200&q=80",
// ];

// const AudioModule = (() => {
//   try {
//     const { Audio } = require("expo-av");
//     return Audio;
//   } catch (error) {
//     console.warn("expo-av Audio không có", error);
//     return null;
//   }
// })();

// function shuffle<T>(items: T[]) {
//   const arr = [...items];
//   for (let i = arr.length - 1; i > 0; i--) {
//     const j = Math.floor(Math.random() * (i + 1));
//     [arr[i], arr[j]] = [arr[j], arr[i]];
//   }
//   return arr;
// }

// function createDeck(rows: number, cols: number, useImage: boolean): CardType[] {
//   const total = rows * cols;
//   const pairCount = Math.floor(total / 2);

//   const cards: CardType[] = [];

//   // Lấy ngẫu nhiên một bộ emoji từ emojiCollections
//   const randomIndex = Math.floor(Math.random() * emojiCollections.length);
//   const emojiSet = emojiCollections[randomIndex];

//   for (let i = 0; i < pairCount; i++) {
//     const usingImage = useImage && i < imagePool.length;

//     const value = usingImage ? "" : emojiSet[i % emojiSet.length];

//     const uri = usingImage ? imagePool[i % imagePool.length] : undefined;

//     const item: CardType = {
//       id: `${usingImage ? uri : value}-${i}-1`,
//       value: usingImage ? "" : value,
//       pairId: i,
//       isMatched: false,
//       cardType: usingImage ? "image" : "emoji",
//       uri,
//     };
//     const item2: CardType = {
//       id: `${usingImage ? uri : value}-${i}-2`,
//       value: usingImage ? "" : value,
//       pairId: i,
//       isMatched: false,
//       cardType: usingImage ? "image" : "emoji",
//       uri,
//     };

//     cards.push(item, item2);
//   }

//   if (total % 2 === 1) {
//     const extraIndex = pairCount % emojiPool.length;
//     cards.push({
//       id: `extra-${extraIndex}`,
//       value: emojiPool[extraIndex],
//       pairId: -1,
//       isMatched: false,
//       cardType: "emoji",
//     });
//   }

//   return shuffle(cards);
// }

// export default function GameScreenOrg() {
//   const route = useRoute<RouteProp<RootStackParamList, "Game">>();
//   const navigation = useNavigation<any>();
//   const { theme, isDark } = useContext(AppContext);
//   const ui = useMemo(
//     () =>
//       isDark
//         ? {
//             bg: "#0A1628",
//             panel: "#0D1F3C",
//             panelSoft: "#162040",
//             panelStrong: "#1E3A6A",
//             border: "#2A4A80",
//             text: "#FFFFFF",
//             textSecondary: "#8BA4C6",
//             textMuted: "#5A7A9A",
//             accent: "#F5A623",
//             accentTextOn: "#0A1628",
//             overlay: "rgba(0,0,0,0.75)",
//             cardBack: "#1E3A6A",
//             cardFace: "#E8F0FF",
//             cardFaceBorder: "#A0B8E0",
//           }
//         : {
//             bg: "#F4F8FF",
//             panel: "#FFFFFF",
//             panelSoft: "#EEF4FF",
//             panelStrong: "#E7F0FF",
//             border: "#AFC8EC",
//             text: "#10233F",
//             textSecondary: "#355A86",
//             textMuted: "#5E7FA6",
//             accent: "#CC7E00",
//             accentTextOn: "#FFFFFF",
//             overlay: "rgba(10,22,40,0.42)",
//             cardBack: "#D9E8FF",
//             cardFace: "#FFFFFF",
//             cardFaceBorder: "#AFC8EC",
//           },
//     [isDark]
//   );
//   const styles = useMemo(() => createStyles(ui), [ui]);

//   const { level, rows, cols, playerName: nameParam = "" } = route.params;
//   const totalCards = rows * cols;

//   const [cards, setCards] = useState<CardType[]>([]);
//   const [flippedIds, setFlippedIds] = useState<string[]>([]);
//   const [lock, setLock] = useState(false);
//   const [gameStatus, setGameStatus] = useState<"idle" | "playing" | "win">(
//     "idle",
//   );
//   const [startTime, setStartTime] = useState<number | null>(null);
//   const [endTime, setEndTime] = useState<number | null>(null);
//   const [elapsed, setElapsed] = useState(0);
//   const [bestTime, setBestTime] = useState<number | null>(null);
//   const [useImageMode, setUseImageMode] = useState(false);
//   const [playerName, setPlayerName] = useState(nameParam);
//   const [showWinModal, setShowWinModal] = useState(false);

//   const [showConfirmHome, setShowConfirmHome] = useState(false);
//   const [showSetting, setShowSetting] = useState(false);
//   const [soundOn, setSoundOn] = useState(true);

//   useEffect(() => {
//     startNewGame();
//   }, [rows, cols]);

//   useEffect(() => {
//     startNewGame();
//   }, [useImageMode]);

//   useEffect(() => {
//     let isActive = true;

//     const loadBest = async () => {
//       const best = await loadBestTime(level);
//       if (!isActive) return;
//       setBestTime(best);
//     };

//     loadBest();

//     return () => {
//       isActive = false;
//     };
//   }, [level]);

//   useEffect(() => {
//     if (!startTime || endTime) return;
//     const intervalId = setInterval(() => {
//       setElapsed(Math.round((Date.now() - startTime) / 1000));
//     }, 250);

//     return () => clearInterval(intervalId);
//   }, [startTime, endTime]);

//   const matchedCount = useMemo(
//     () => cards.filter((c) => c.isMatched).length,
//     [cards],
//   );

//   const medalText = useMemo(() => {
//     if (elapsed === 0) return "⚪";
//     if (elapsed <= Math.max(15, totalCards / 2)) return "🥇";
//     if (elapsed <= Math.max(30, totalCards * 0.75)) return "🥈";
//     return "🥉";
//   }, [elapsed, totalCards]);

//   const cardSize = useMemo(() => {
//     const w = Dimensions.get("window").width;
//     const base = Math.floor((w - 12 - cols * 8) / cols);
//     return Math.max(50, Math.min(85, base));
//   }, [cols]);

//   async function startNewGame() {
//     LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

//     if (useImageMode) {
//       await Promise.all(
//         imagePool
//           .slice(0, Math.ceil((rows * cols) / 2))
//           .map((uri) => Image.prefetch(uri)),
//       );
//     }

//     setCards(createDeck(rows, cols, useImageMode));
//     setFlippedIds([]);
//     setLock(false);
//     setGameStatus("idle");
//     setStartTime(null);
//     setEndTime(null);
//     setElapsed(0);
//     setShowWinModal(false);
//   }

//   const saveWinRecord = async () => {
//     const name = playerName.trim() || "Khách";
//     const d = new Date();
//     const date = `${String(d.getDate()).padStart(2, "0")}/${String(
//       d.getMonth() + 1,
//     ).padStart(2, "0")}/${d.getFullYear()}`;
//     await addHistoryRecord({
//       name,
//       level,
//       duration: elapsed,
//       date,
//       score: 0,
//     });
//   };

//   const handleReplay = async () => {
//     await saveWinRecord();
//     await startNewGame();
//   };

//   const handleGoHome = async () => {
//     await saveWinRecord();
//     navigation.goBack();
//   };

//   const playSound = async (type: "match" | "miss" | "win") => {
//     if (!soundOn) return;
//     if (!AudioModule) return;
//     const soundAssets: Record<string, any> = {
//       match: require("../../../assets/data/sounds/match.mp3"),
//       miss: require("../../../assets/data/sounds/miss.mp3"),
//       win: require("../../../assets/data/sounds/win.mp3"),
//     };

//     try {
//       const { sound } = await AudioModule.Sound.createAsync(soundAssets[type]);
//       await sound.playAsync();
//       setTimeout(() => sound.unloadAsync(), 1000);
//     } catch (error) {
//       console.warn("Lỗi phát âm thanh", error);
//     }
//   };

//   const tryFinish = async (updatedCards: CardType[]) => {
//     const nowMatched = updatedCards.filter((c) => c.isMatched).length;
//     if (nowMatched >= totalCards) {
//       const end = Date.now();
//       setEndTime(end);
//       setGameStatus("win");
//       if (startTime) {
//         const durationSec = Math.round((end - startTime) / 1000);
//         setElapsed(durationSec);
//         const isNew = await saveBestTime(level, durationSec);
//         if (isNew) setBestTime(durationSec);
//         playSound("win");
//         setTimeout(() => setShowWinModal(true), 400);
//       }
//     }
//   };

//   const flipCard = (card: CardType) => {
//     if (
//       lock ||
//       card.isMatched ||
//       flippedIds.includes(card.id) ||
//       flippedIds.length >= 2
//     ) {
//       return;
//     }

//     if (!startTime) {
//       setStartTime(Date.now());
//       setGameStatus("playing");
//     }

//     const nextFlipped = [...flippedIds, card.id];
//     LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
//     setFlippedIds(nextFlipped);

//     if (nextFlipped.length === 2) {
//       const first = cards.find((c) => c.id === nextFlipped[0]);
//       const second = cards.find((c) => c.id === nextFlipped[1]);

//       if (!first || !second) return;

//       if (first.pairId === second.pairId) {
//         console.log("Matched pair found", {
//           pairId: first.pairId,
//           firstCardId: first.id,
//           secondCardId: second.id,
//           cardType: first.cardType,
//           value: first.cardType === "image" ? first.uri : first.value,
//         });

//         setLock(true);
//         playSound("match");

//         setTimeout(() => {
//           LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

//           const updated = cards.map((c) =>
//             c.pairId === first.pairId ? { ...c, isMatched: true } : c,
//           );

//           setCards(updated);
//           setFlippedIds([]);
//           setLock(false);
//           void tryFinish(updated);
//         }, 1000);
//       } else {
//         setLock(true);
//         //  playSound("miss");
//         setTimeout(() => {
//           setFlippedIds([]);
//           setLock(false);
//         }, 700);
//       }
//     }
//   };

//   return (
//     <View style={styles.root}>
//       <StatusBar
//         barStyle={isDark ? "light-content" : "dark-content"}
//         backgroundColor={theme.background}
//       />

//       {/* ── Top bar ──────────────────────────────────────────────── */}
//       <View style={styles.topBar}>
//         {/* <Text style={styles.matchLabel}>
//           Đã ghép:{" "}
//           <Text style={styles.matchCount}>{matchedCount}</Text>/{totalCards}
//         </Text> */}

//         <TouchableOpacity
//           style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
//           onPress={() => setShowConfirmHome(true)}
//           activeOpacity={0.8}
//         >
//           <Text style={{ fontSize: 18, color: ui.accent }}>🏠</Text>
//           <Text style={{ color: ui.accent, fontWeight: "700", fontSize: 15 }}>
//             Home
//           </Text>
//         </TouchableOpacity>

//         <View style={styles.statsRow}>
//           <View style={styles.statPill}>
//             <Text style={styles.statLabel}>🕐</Text>
//             <Text style={styles.statValue}>{elapsed}s</Text>
//           </View>
//           {bestTime !== null && (
//             <View style={styles.statPill}>
//               <Text style={styles.statLabel}>🏆</Text>
//               <Text style={styles.statValue}>{bestTime}s</Text>
//             </View>
//           )}
//           {/* <View style={styles.statPill}>
//             <Text style={styles.statLabel}>{medalText}</Text>
//           </View> */}

//           <TouchableOpacity
//             style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
//             onPress={() => setShowSetting(true)}
//             activeOpacity={0.8}
//           >
//             <Text style={{ fontSize: 18, color: ui.textSecondary }}>⚙️</Text>
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* ── Sub bar ──────────────────────────────────────────────── */}
//       <View style={styles.subBar}></View>

//       {/* ── Card board ───────────────────────────────────────────── */}
//       <FlatList
//         data={cards}
//         keyExtractor={(item) => item.id}
//         numColumns={cols}
//         scrollEnabled
//         initialNumToRender={totalCards}
//         removeClippedSubviews
//         contentContainerStyle={styles.board}
//         renderItem={({ item }) => {
//           const isFlipped = flippedIds.includes(item.id) || item.isMatched;
//           const isMatched = item.isMatched;
//           return (
//             <TouchableOpacity
//               activeOpacity={0.8}
//               onPress={() => flipCard(item)}
//               disabled={isMatched || lock}
//               style={[
//                 styles.card,
//                 {
//                   width: cardSize,
//                   height: cardSize,
//                   backgroundColor: isMatched
//                     ? "transparent"
//                     : isFlipped
//                       ? ui.cardFace
//                       : ui.cardBack,
//                   borderColor: isMatched
//                     ? "transparent"
//                     : isFlipped
//                       ? ui.cardFaceBorder
//                       : ui.border,
//                 },
//               ]}
//             >
//               {isFlipped && !isMatched ? (
//                 item.cardType === "image" && item.uri ? (
//                   <Image
//                     source={{ uri: item.uri }}
//                     style={[
//                       styles.cardImage,
//                       { width: cardSize - 12, height: cardSize - 12 },
//                     ]}
//                   />
//                 ) : (
//                   <Text
//                     style={[styles.cardText, { fontSize: cardSize * 0.44 }]}
//                   >
//                     {item.value}
//                   </Text>
//                 )
//               ) : null}
//             </TouchableOpacity>
//           );
//         }}
//       />

//       {/* Confirm Back to Home Modal */}
//       <Modal
//         visible={!!showConfirmHome}
//         transparent
//         animationType="slide" // đổi từ "fade" sang "slide"
//         presentationStyle="pageSheet" // hoặc "overFullScreen" tùy ý
//         onRequestClose={() => setShowConfirmHome(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={[styles.winBox, { padding: 24, alignItems: "center" }]}>
//             <Text style={{ fontSize: 32, marginBottom: 8 }}>❓</Text>
//             <Text
//               style={{
//                 color: ui.text,
//                 fontSize: 17,
//                 fontWeight: "700",
//                 marginBottom: 10,
//               }}
//             >
//               Bạn muốn hủy game và về màn hình Home?
//             </Text>
//             <View
//               style={{
//                 flexDirection: "row",
//                 gap: 16,
//                 marginTop: 10,
//                 width: "100%",
//               }}
//             >
//               <TouchableOpacity
//                 style={[
//                   styles.winBtnSecondary,
//                   { paddingVertical: 10, flex: 1 },
//                 ]}
//                 onPress={() => setShowConfirmHome(false)}
//               >
//                 <Text style={styles.winBtnSecondaryText}>Không</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.winBtnPrimary, { paddingVertical: 10, flex: 1 }]}
//                 onPress={() => {
//                   setShowConfirmHome(false);
//                   navigation.goBack();
//                 }}
//               >
//                 <Text style={styles.winBtnPrimaryText}>Có</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* Setting Modal */}
//       <Modal
//         visible={!!showSetting}
//         transparent
//         animationType="slide"
//         presentationStyle="pageSheet"
//         onRequestClose={() => setShowSetting(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={[styles.winBox, { padding: 24, alignItems: "center" }]}>
//             <View style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 25 }}>
//               <Text style={{ fontSize: 20 , paddingRight: 8 }}>⚙️</Text>
//               <Text
//                 style={{
//                   color: ui.text,
//                   fontSize: 18,
//                   fontWeight: "700",   
//                   paddingRight: 15             
//                 }}
//               >
//                 Cài đặt
//               </Text>

//             </View>
//             {/* Reset Game */}
//             <TouchableOpacity
//               style={[
//                 styles.modeBtn,
//                 { width: 180, marginBottom: 18, alignSelf: "center" },
//               ]}
//               onPress={() => {
//                 setShowSetting(false);
//                 startNewGame();
//               }}
//             >
//               <Text style={{ color: ui.text, fontWeight: "700", fontSize: 15 , textAlign: "center"}}>
//                 🔄 Chơi lại game
//               </Text>
//             </TouchableOpacity>
//             {/* Toggle Sound */}
//             <TouchableOpacity
//               style={[styles.modeBtn, { width: 180, alignSelf: "center" }]}
//               onPress={() => setSoundOn((v) => !v)}
//             >
//               <Text style={{ color: ui.text, fontWeight: "700", fontSize: 15 , textAlign: "center"}}>
//                 {soundOn ? "🔊  Tắt âm thanh" : "🔇  Bật âm thanh"}
//               </Text>
//             </TouchableOpacity>
            
//             <TouchableOpacity
//               style={{ marginTop: 24 , marginBottom: 34}}
//               onPress={() => setShowSetting(false)}
//             >
//               <Text style={{ color: ui.textSecondary, fontSize: 15 }}>Đóng</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* ── Win Modal ────────────────────────────────────────────── */}
//       <Modal
//         visible={showWinModal}
//         transparent
//         animationType="slide"
//         onRequestClose={() => {}}
//         // Thêm thuộc tính này để căn giữa nội dung modal
//         presentationStyle="overFullScreen"
//       >
//         <View style={styles.modalOverlayTop}>
//           <View style={styles.winBoxTop}>
//             <Text style={styles.winEmoji}>🎉</Text>
//             <Text style={styles.winTitle}>Chúc mừng!</Text>
//             <Text style={styles.winSubtitle}>
//               Đã hoàn thành màn{" "}
//               <Text style={{ color: ui.accent }}>
//                 {level === "easy" ? "Dễ" : "Khó"}
//               </Text>
//               !
//             </Text>

//             {/* Stats */}
//             <View style={styles.winStatsRow}>
//               <View style={styles.winStat}>
//                 <Text style={styles.winStatValue}>{elapsed}s</Text>
//                 <Text style={styles.winStatLabel}>Thời gian</Text>
//               </View>
//               <View style={[styles.winStat, styles.winStatMid]}>
//                 <Text style={[styles.winStatValue, { fontSize: 26 }]}>
//                   {medalText}
//                 </Text>
//                 <Text style={styles.winStatLabel}>Hạng</Text>
//               </View>
//               <View style={styles.winStat}>
//                 <Text style={[styles.winStatValue, { color: ui.accent }]}>
//                   {bestTime !== null ? `${bestTime}s` : "--"}
//                 </Text>
//                 <Text style={styles.winStatLabel}>Kỷ lục</Text>
//               </View>
//             </View>

//             {/* Name input */}
//             <Text style={styles.nameLabel}>Nhập tên của bạn:</Text>
//             <TextInput
//               style={styles.nameInput}
//               placeholder="Tên người chơi..."
//               placeholderTextColor={ui.textMuted}
//               value={playerName}
//               onChangeText={setPlayerName}
//               maxLength={20}
//               returnKeyType="done"
//             />

//             {/* Buttons */}
//             <View style={styles.winBtnRow}>
//               <TouchableOpacity
//                 style={styles.winBtnSecondary}
//                 onPress={handleReplay}
//                 activeOpacity={0.85}
//               >
//                 <Text style={styles.winBtnSecondaryText}>🔄 Chơi lại</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={styles.winBtnPrimary}
//                 onPress={handleGoHome}
//                 activeOpacity={0.85}
//               >
//                 <Text style={styles.winBtnPrimaryText}>🏠 Về Home</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }

// const createStyles = (ui: {
//   bg: string;
//   panel: string;
//   panelSoft: string;
//   panelStrong: string;
//   border: string;
//   text: string;
//   textSecondary: string;
//   textMuted: string;
//   accent: string;
//   accentTextOn: string;
//   overlay: string;
//   cardBack: string;
//   cardFace: string;
//   cardFaceBorder: string;
// }) =>
//   StyleSheet.create({
//   root: { flex: 1, backgroundColor: ui.bg },

//   // Top bar
//   topBar: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingHorizontal: 25,
//     paddingTop: Platform.OS === "android" ? 45 : 45,
//     paddingBottom: 10,
//   },
//   backBtn: {
//     backgroundColor: ui.panelStrong,
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: ui.border,
//   },
//   backBtnText: { color: ui.text, fontSize: 14, fontWeight: "600" },
//   statsRow: { flexDirection: "row", gap: 8 },
//   statPill: {
//     backgroundColor: ui.panelStrong,
//     borderRadius: 20,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     borderWidth: 1,
//     borderColor: ui.border,
//   },
//   statLabel: { fontSize: 12 },
//   statValue: { fontSize: 13, color: ui.text, fontWeight: "700" },

//   // Sub bar
//   subBar: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingHorizontal: 16,
//     paddingBottom: 8,
//   },
//   matchLabel: { fontSize: 14, color: ui.textSecondary },
//   matchCount: { color: ui.accent, fontWeight: "700" },
//   subButtons: { flexDirection: "row", gap: 8 },
//   modeBtn: {
//     backgroundColor: ui.panelStrong,
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: ui.border,
//   },
//   modeBtnText: { color: ui.text, fontSize: 13, fontWeight: "600" },

//   // Board
//   board: { paddingHorizontal: 8, paddingBottom: 24, alignItems: "center" },
//   card: {
//     margin: 4,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 1.5,
//     overflow: "hidden",
//   },
//   cardText: { textAlign: "center" },
//   cardImage: { borderRadius: 6, resizeMode: "cover" },
//   checkMark: { fontSize: 24, color: "#22C55E" },

//   // Win modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: ui.overlay,
//     justifyContent: "flex-end",
//   },
//   modalOverlayTop: {
//     flex: 1,
//     backgroundColor: ui.overlay,
//     justifyContent: "flex-start",
//   },

//   winBox: {
//     backgroundColor: ui.panel,
//     borderTopLeftRadius: 28,
//     borderTopRightRadius: 28,
//     padding: 28,
//     paddingBottom: 44,
//     borderWidth: 1,
//     borderColor: ui.border,
//     alignItems: "center",
//   },
//   winBoxTop: {
//     backgroundColor: ui.panel,
//     borderBottomLeftRadius: 28,
//     borderBottomRightRadius: 28,
//     padding: 28,
//     paddingBottom: 44,
//     borderWidth: 1,
//     borderColor: ui.border,
//     alignItems: "center",
//   },

//   winEmoji: { fontSize: 52, marginBottom: 8 },
//   winTitle: {
//     fontSize: 28,
//     fontWeight: "800",
//     color: ui.text,
//     marginBottom: 4,
//   },
//   winSubtitle: { fontSize: 15, color: ui.textSecondary, marginBottom: 20 },
//   winStatsRow: {
//     flexDirection: "row",
//     width: "100%",
//     marginBottom: 24,
//     backgroundColor: ui.panelSoft,
//     borderRadius: 16,
//     overflow: "hidden",
//   },
//   winStat: { flex: 1, alignItems: "center", paddingVertical: 14 },
//   winStatMid: {
//     borderLeftWidth: 1,
//     borderRightWidth: 1,
//     borderColor: ui.border,
//   },
//   winStatValue: { fontSize: 22, fontWeight: "800", color: ui.text },
//   winStatLabel: { fontSize: 12, color: ui.textMuted, marginTop: 4 },
//   nameLabel: {
//     alignSelf: "flex-start",
//     fontSize: 14,
//     color: ui.textSecondary,
//     marginBottom: 8,
//   },
//   nameInput: {
//     backgroundColor: ui.panelSoft,
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: ui.border,
//     color: ui.text,
//     fontSize: 16,
//     paddingHorizontal: 16,
//     paddingVertical: 13,
//     width: "100%",
//     marginBottom: 20,
//   },
//   winBtnRow: { flexDirection: "row", width: "100%", gap: 12 },
//   winBtnSecondary: {
//     flex: 1,
//     backgroundColor: ui.panelStrong,
//     borderRadius: 14,
//     paddingVertical: 14,
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: ui.border,
//   },
//   winBtnSecondaryText: {
//     color: ui.text,
//     fontSize: 15,
//     fontWeight: "700",
//     textAlign: "center",
//   },
//   winBtnPrimary: {
//     flex: 1,
//     backgroundColor: "#F5A623",
//     borderRadius: 14,
//     paddingVertical: 14,
//     alignItems: "center",
//   },
//   winBtnPrimaryText: {
//     color: ui.accentTextOn,
//     fontSize: 15,
//     fontWeight: "800",
//     textAlign: "center",
//   },
// });