export function priorityLabel(priority: string) {
  if (priority === "high") return "優先";
  if (priority === "medium") return "次";
  return "余裕があれば";
}

export function storagePriorityLabel(priority: string) {
  return priority === "must" ? "必須" : "あると便利";
}

export function roomTypeLabel(roomType: string) {
  const labels: Record<string, string> = {
    auto: "自動判定",
    desk: "デスク",
    living: "リビング",
    closet: "クローゼット",
    bedroom: "寝室",
    kitchen: "キッチン",
    other: "その他"
  };
  return labels[roomType] ?? roomType;
}
