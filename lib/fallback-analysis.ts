import type { Goal, RoomAnalysisResult, RoomType } from "@/types/room";

export function createFallbackAnalysis(roomType: RoomType, _goal: Goal): RoomAnalysisResult {
  const detected = roomType === "auto" ? "living" : roomType;

  return {
    room_type: detected,
    summary: "写真解析の代替結果です。床と作業面の一時置きを減らし、使う場所の近くに定位置を作ると進めやすい状態です。",
    problems: [
      {
        type: "temporary_storage",
        label: "一時置きが多い",
        severity: 4,
        evidence: "床や水平面に物が集まりやすい前提で、最初に退避場所を作る必要があります。",
        action: "ゴミ、洗濯物、戻す物の3分類だけで先に分けます。"
      },
      {
        type: "no_fixed_place",
        label: "定位置が曖昧",
        severity: 4,
        evidence: "よく使う物ほど戻す場所が決まっていない可能性があります。",
        action: "毎日使う物だけを手の届く範囲に残します。"
      },
      {
        type: "blocked_flow",
        label: "動線を先に空けたい",
        severity: 3,
        evidence: "床面が使えないと次の作業が進みにくくなります。",
        action: "入口から部屋中央までの細い通路を先に作ります。"
      }
    ],
    zones: [
      {
        name: "作業ゾーン",
        location: "テーブルやデスクの上",
        purpose: "今使う物だけを置く",
        recommendation: "紙類と小物を1つのトレーにまとめ、作業面を半分以上空けます。"
      },
      {
        name: "退避ゾーン",
        location: "部屋の端または空き箱",
        purpose: "分類前の物を一時的に集める",
        recommendation: "10分以内に見直す前提で、戻す物だけを置きます。"
      }
    ],
    cleanup_steps: [
      {
        id: "step_001",
        order: 1,
        title: "ゴミを先に集める",
        description: "明らかなゴミ、空き容器、不要な紙を1袋にまとめます。判断に迷う物は触らず残します。",
        estimated_minutes: 5,
        priority: "high",
        completed: false
      },
      {
        id: "step_002",
        order: 2,
        title: "床の通路を空ける",
        description: "入口からよく使う場所まで、幅40cm程度の通路を作ります。物は退避ゾーンに寄せます。",
        estimated_minutes: 8,
        priority: "high",
        completed: false
      },
      {
        id: "step_003",
        order: 3,
        title: "戻す物を3か所に分ける",
        description: "毎日使う物、週1で使う物、保留の物に分けます。毎日使う物だけ手前に残します。",
        estimated_minutes: 10,
        priority: "medium",
        completed: false
      },
      {
        id: "step_004",
        order: 4,
        title: "小物の定位置を1つ作る",
        description: "鍵、充電器、リモコンなど迷子になりやすい物を小さな箱かトレーにまとめます。",
        estimated_minutes: 7,
        priority: "medium",
        completed: false
      }
    ],
    storage_items: [
      {
        name: "浅いトレー",
        quantity: 1,
        purpose: "毎日使う小物の定位置",
        priority: "must",
        placement: "作業面の端"
      },
      {
        name: "紙袋または空き箱",
        quantity: 2,
        purpose: "戻す物と保留物の一時分類",
        priority: "must",
        placement: "部屋の端"
      },
      {
        name: "ケーブルクリップ",
        quantity: 3,
        purpose: "充電ケーブルの散らかり防止",
        priority: "nice_to_have",
        placement: "コンセント周辺"
      }
    ],
    layout: {
      concept: "床を空けて、使う場所の近くに戻す",
      description: "中央と入口付近は何も置かない通路にし、毎日使う物は作業面の端へ集約します。保留物は部屋の端の箱に限定します。",
      zones: ["入口から中央までの通路", "作業面の小物トレー", "部屋端の退避箱"]
    },
    rules: ["床に物を置く前に退避箱へ入れる", "1日5分だけ作業面を戻す", "保留箱は週1回、3つだけ処理する"]
  };
}
