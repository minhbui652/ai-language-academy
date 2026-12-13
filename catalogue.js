// PDF page numbers (including front matter), checked against the FSI bookmarks.
export const books = [
  {title:'Giao tiếp ban đầu', pages:700, start:1,
    offsets:[16,44,82,118,160,192,228,274,318,372,420,460,512,564,614],
    topics:['Câu nói thông dụng I','Câu nói thông dụng II','White đến Surlandia','Gặp nhau tại đại sứ quán','Ngày đầu đi làm','Ăn trưa cùng nhau','Tìm căn hộ','Căn hộ của hàng xóm','Đến nhà Molina','Giặt đồ','Phỏng vấn người giúp việc','Căn hộ mất nước','Đi dự tiệc','Đón gia đình','Làm thủ tục hải quan']},
  {title:'Đời sống và mua sắm', pages:717, start:16,
    offsets:[10,48,88,130,168,210,276,314,366,418,450,480,544,594,636],
    topics:['Tham quan','Đời sống xã hội','Công việc của Carmen','Thăm phái bộ không quân I','Thăm phái bộ không quân II','Thời tiết','Chuẩn bị đi chợ','Mua hàng ở chợ','Mua hàng ở cửa hiệu','Phỏng vấn thị thực I','Phỏng vấn thị thực II','Thể thao','Sân gôn','Sân quần vợt','Đấu bò']},
  {title:'Gặp gỡ và đi lại', pages:615, start:31,
    offsets:[14,44,76,110,144,182,222,262,300,334,364,398,436,478,520],
    topics:['Bữa tối nhà Molina','Chuyện trò sau bữa tối','Chào tạm biệt','Trò chuyện với nhà kinh tế','Tiệc nướng ngoài trời','Gọi điện thoại','Tiệc cocktail','Bỏ thuốc để mua xe','Mua ô tô','Bà của Carmen qua đời','Sinh viên đình công','Ở hiệu cắt tóc','Tại trạm xăng','Ngoài bãi biển','Lễ rửa tội']},
  {title:'Văn hóa và xã hội', pages:464, start:46,
    offsets:[12,52,98,136,176,206,242,286,328,362],
    topics:['José bị ốm','Bàn về ngôn ngữ','Trung tâm giao lưu song phương','Tranh cử quốc hội','Thích nghi với cuộc sống mới','Một tai nạn','Chọn ngày cưới','Trò chuyện về văn học','Quà cưới','Tiệc cưới']}
];

export function validPage(volume,page) {
  return Number.isInteger(volume) && volume >= 1 && volume <= books.length &&
    Number.isInteger(page) && page >= 1 && page <= books[volume-1].pages;
}

export function remember(previous,volume,page,at = new Date().toISOString()) {
  if (!validPage(volume,page)) throw Error('Trang không hợp lệ.');
  const recent = previous?.recent ?? [];
  return {
    last: {...previous?.last,[volume]:page},
    recent:[{volume,page,at}, ...recent.filter(r => r.volume !== volume || r.page !== page)].slice(0,30)
  };
}
