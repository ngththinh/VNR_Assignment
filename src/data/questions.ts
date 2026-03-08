export const KEYWORD = "KHANGCHIENTOANDAN";
export const MAX_KEY_IDX = 11; // the keyword column is at this 0-based column index

export interface Question {
  id: number;
  question: string;     // clue shown to the player
  keyLetter: string;
  keyLetterIdx: number; // position of keyLetter inside answerNorm
  answerNorm: string;   // uppercase, no diacritics, no spaces
  answer: string;       // display form (with diacritics)
  solved?: boolean;
}

// Answers verified: normalize(ĐÔNG KHÊ)=DONGKHE, K at idx 4, etc.
export const questions: Question[] = [
  { id:1,  question:"Thị trấn ở Cao Bằng được giải phóng mở màn Chiến dịch Biên Giới Thu Đông 1950.",
            keyLetter:"K", keyLetterIdx:4,  answerNorm:"DONGKHE",                     answer:"Đông Khê" },
  { id:2,  question:"Tổng Bí thư Đảng Lao động Việt Nam, tác giả tác phẩm 'Kháng chiến nhất định thắng lợi'.",
            keyLetter:"H", keyLetterIdx:7,  answerNorm:"TRUONGCHINH",                 answer:"Trường Chinh" },
  { id:3,  question:"Thủ đô Việt Nam, nơi quân dân cả nước chiến đấu bảo vệ trong 60 ngày đêm cuối 1946.",
            keyLetter:"A", keyLetterIdx:1,  answerNorm:"HANOI",                       answer:"Hà Nội" },
  { id:4,  question:"Hình thức chiến tranh dựa vào sức mạnh của toàn thể nhân dân, là đường lối quân sự của Đảng.",
            keyLetter:"N", keyLetterIdx:4,  answerNorm:"CHIENTRANHNHANDAN",           answer:"Chiến tranh nhân dân" },
  { id:5,  question:"Lực lượng vũ trang chính quy được thành lập tháng 5/1945, tiền thân của Quân đội nhân dân Việt Nam.",
            keyLetter:"G", keyLetterIdx:11, answerNorm:"QUANDOIQUOCGIAVIETNAM",       answer:"Quân đội quốc gia Việt Nam" },
  { id:6,  question:"Tỉnh biên giới phía Bắc được giải phóng hoàn toàn trong Chiến dịch Biên Giới Thu Đông 1950.",
            keyLetter:"C", keyLetterIdx:0,  answerNorm:"CAOBANG",                     answer:"Cao Bằng" },
  { id:7,  question:"Đơn vị tình nguyện ở lại chiến đấu trong lòng Hà Nội suốt 60 ngày đêm (tháng 12/1946 - 2/1947).",
            keyLetter:"H", keyLetterIdx:10, answerNorm:"TRUNGDOANTHUDO",              answer:"Trung đoàn Thủ Đô" },
  { id:8,  question:"Chiến dịch quân sự năm 1950 giải phóng vùng biên giới Việt - Trung, phá thế bao vây của địch.",
            keyLetter:"I", keyLetterIdx:2,  answerNorm:"CHIENDICHBIENGIOITHUDONG",    answer:"Chiến dịch Biên Giới Thu Đông" },
  { id:9,  question:"Văn kiện Chủ tịch Hồ Chí Minh công bố ngày 19/12/1946, kêu gọi cả nước đứng lên kháng chiến.",
            keyLetter:"E", keyLetterIdx:4,  answerNorm:"LOIKEUGOITOANQUOCKHANGCHIEN", answer:"Lời kêu gọi Toàn quốc kháng chiến" },
  { id:10, question:"Quốc gia đầu tiên đặt quan hệ ngoại giao và chi viện vũ khí cho Việt Nam Dân chủ Cộng hòa (1950).",
            keyLetter:"N", keyLetterIdx:3,  answerNorm:"TRUNGQUOC",                   answer:"Trung Quốc" },
  { id:11, question:"Căn cứ địa kháng chiến chính của Trung ương Đảng và Chính phủ trong giai đoạn 1946–1954.",
            keyLetter:"T", keyLetterIdx:3,  answerNorm:"VIETBAC",                     answer:"Việt Bắc" },
  { id:12, question:"Chiến dịch năm 1947 đánh bại cuộc tấn công của Pháp lên căn cứ địa cách mạng miền Bắc.",
            keyLetter:"O", keyLetterIdx:11, answerNorm:"VIETBACTHUDONG",              answer:"Việt Bắc Thu Đông" },
  { id:13, question:"Đại tướng, Tổng Tư lệnh Quân đội nhân dân Việt Nam, chỉ huy nhiều chiến dịch lớn trong kháng chiến.",
            keyLetter:"A", keyLetterIdx:10, answerNorm:"VONGUYENGIAP",                answer:"Võ Nguyên Giáp" },
  { id:14, question:"Phương châm chiến lược của cuộc kháng chiến: tránh quyết chiến sớm, bền bỉ tiêu hao sinh lực địch.",
            keyLetter:"N", keyLetterIdx:2,  answerNorm:"DANHLAUDAI",                  answer:"Đánh lâu dài" },
  { id:15, question:"Lực lượng chủ thể trong đường lối kháng chiến 'toàn dân', được Đảng tin tưởng và dựa vào.",
            keyLetter:"D", keyLetterIdx:4,  answerNorm:"NHANDAN",                     answer:"Nhân dân" },
  { id:16, question:"Theo Lời kêu gọi Toàn quốc kháng chiến, mỗi ngôi nhà, mỗi làng xã là một '... của Tổ quốc'.",
            keyLetter:"A", keyLetterIdx:2,  answerNorm:"PHAODAI",                     answer:"Pháo đài" },
  { id:17, question:"Tính chất của cuộc kháng chiến: kháng chiến trên tất cả các lĩnh vực quân sự, chính trị, kinh tế, văn hóa.",
            keyLetter:"N", keyLetterIdx:3,  answerNorm:"TOANDIEN",                    answer:"Toàn diện" },
];

export function normalize(str: string): string {
  return str
    .replace(/\u0111/g, "d").replace(/\u0110/g, "D")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/[^A-Z]/g, "");
}
