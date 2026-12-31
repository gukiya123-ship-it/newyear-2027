/* OPIc IH 스피킹 뱅크 1~18 */
window.OPIC_BANK = (window.OPIC_BANK || []).concat([
{
  id: "O01", topic: "self", slot: "자기소개 1~2번",
  qEn: "Tell me a little bit about yourself.",
  qKo: "자기소개를 간단히 해 주세요.",
  phrases: [
    { en: "I'd like to describe myself in three words: curious, persistent, and reliable.", ko: "세 단어로 저를 소개할게요. 호기심 많고, 끈기 있고, 믿음직한 사람이에요." },
    { en: "I'm a university senior majoring in business administration.", ko: "경영학을 전공하는 4학년 대학생이에요." },
    { en: "I'm currently preparing for the CPA exam, which takes a lot of discipline.", ko: "지금은 CPA 시험을 준비 중인데, 꾸준한 자기관리가 많이 필요한 일이에요." },
    { en: "People around me say I'm detail-oriented and good at following through.", ko: "주변에서는 제가 꼼꼼하고 끝까지 해내는 편이라고 해요." },
    { en: "In my free time, I enjoy working out and exploring new cafes.", ko: "여가에는 운동을 하고 새 카페를 찾아다니는 걸 좋아해요." },
    { en: "My long-term goal is to grow into a global auditor who keeps learning.", ko: "장기적인 목표는 계속 배우는 글로벌 감사인으로 성장하는 거예요." }
  ],
  fillers: ["Well,", "To begin with,", "Actually,", "On top of that,"],
  skeleton: [
    { t: "0~5초", en: "I'd like to describe myself in three words: curious, persistent, and reliable.", ko: "오프닝 한 문장으로 성격 키워드 3개를 던져요." },
    { t: "5~20초", en: "I'm a university senior majoring in business administration, and I'm preparing for the CPA exam. That journey taught me how to stay consistent for months.", ko: "신분 + 요즘 하는 일 + 그 일이 만든 성격을 연결해요." },
    { t: "20~35초", en: "For example, I keep a study log every single day and review my mistakes at night. People around me say that's why they trust me with details.", ko: "키워드 하나를 골라 구체적인 습관/예시로 증명해요." },
    { t: "35~45초", en: "In my free time, I enjoy working out and trying new cafes, which keeps me balanced. So overall, I'm a steady person who makes progress step by step.", ko: "취미로 인간미를 더하고, 한 문장으로 마무리해요." }
  ],
  model: {
    en: "Well, I'd like to describe myself in three words: curious, persistent, and reliable. I'm a university senior majoring in business administration, and I'm currently preparing for the CPA exam. That's why I spend most of my day studying accounting and auditing. People around me say I'm really detail-oriented — for example, I keep a study log every single day and review my mistakes at night. In my free time, I enjoy working out and trying new cafes, which helps me stay balanced. My long-term goal is to grow into a global auditor who never stops learning. So overall, I'm a steady person who makes progress step by step.",
    ko: "음, 세 단어로 저를 소개하고 싶어요. 호기심 많고, 끈기 있고, 믿음직한 사람이에요. 저는 경영학을 전공하는 4학년이고 지금은 CPA 시험을 준비하고 있어요. 그래서 하루의 대부분을 회계와 감사를 공부하며 보내요. 주변 사람들은 제가 정말 꼼꼼하다고 말해요. 예를 들어 매일 학습 일지를 쓰고 밤에 틀린 부분을 복습하거든요. 여가 시간에는 운동을 하고 새로운 카페를 찾아다니며 균형을 잡아요. 장기 목표는 배움을 멈추지 않는 글로벌 감사인으로 성장하는 거예요. 전반적으로 저는 한 걸음씩 꾸준히 나아가는 사람이에요."
  }
},
{
  id: "O02", topic: "self", slot: "자기소개 1~2번",
  qEn: "Tell me about your typical weekday. What do you usually do from morning to night?",
  qKo: "평일 하루는 보통 어떻게 보내나요? 아침부터 밤까지 무엇을 하는지 말해 주세요.",
  phrases: [
    { en: "I usually kick off my day around seven with a glass of water and a short stretch.", ko: "보통 7시쯤 물 한 잔과 짧은 스트레칭으로 하루를 시작해요." },
    { en: "Right after breakfast, I dive into my study plan for the day.", ko: "아침을 먹고 바로 그날의 공부 계획에 들어가요." },
    { en: "I try to stick to a fixed schedule because it keeps me from wasting time.", ko: "시간을 낭비하지 않으려고 정해진 일정을 지키려는 편이에요." },
    { en: "In the evening, I wind down by taking a walk or working out for about thirty minutes.", ko: "저녁에는 30분 정도 산책이나 운동을 하며 하루를 정리해요." },
    { en: "Before bed, I write down three things I'm grateful for and plan tomorrow.", ko: "자기 전에는 감사한 일 세 가지를 적고 내일을 계획해요." }
  ],
  fillers: ["Usually,", "After that,", "As for the evening,", "All in all,"],
  skeleton: [
    { t: "0~5초", en: "On a typical weekday, my day is pretty structured — I'd say it runs from seven in the morning to midnight.", ko: "하루의 큰 틀을 한 문장으로 먼저 던져요." },
    { t: "5~20초", en: "I usually wake up around seven, have a quick breakfast, and start studying by eight. My mornings are for the hardest subject, because my brain works best then.", ko: "아침~점심까지 시간 순서로." },
    { t: "20~35초", en: "After lunch, I head to a cafe or a library and keep going until early evening. In the evening I work out for about thirty minutes to clear my head.", ko: "오후~저녁. 구체적인 장소와 이유를 곁들여요." },
    { t: "35~45초", en: "Then I review the day and go to bed around midnight. So my weekdays are simple, but that routine keeps me on track.", ko: "밤 + 마무리 한 문장." }
  ],
  model: {
    en: "On a typical weekday, my day is pretty structured — it runs from about seven in the morning to midnight. I usually wake up around seven, have a quick breakfast, and start studying by eight. My mornings are for the hardest subject, because my brain works best then. After lunch, I head to a cafe or a library and keep going until early evening. In the evening, I work out for about thirty minutes to clear my head, and then I have dinner. Before bed, I write down three things I'm grateful for and plan the next day. So my weekdays are simple, but that routine really keeps me on track.",
    ko: "평일은 꽤 규칙적이에요. 아침 7시부터 자정까지 이어져요. 보통 7시쯤 일어나 간단히 아침을 먹고 8시에는 공부를 시작해요. 오전에는 머리가 가장 잘 돌아가서 제일 어려운 과목을 해요. 점심 후에는 카페나 도서관으로 가서 초저녁까지 이어가고, 저녁에는 머리를 맑게 하려고 30분 정도 운동을 한 뒤 저녁을 먹어요. 자기 전에는 감사한 일 세 가지를 적고 내일을 계획해요. 단순한 하루지만 그 루틴이 저를 제자리에 붙잡아 줘요."
  }
},
{
  id: "O03", topic: "home", slot: "묘사형 3~4번",
  qEn: "Tell me about the place where you live. What does it look like?",
  qKo: "지금 살고 있는 곳을 설명해 주세요. 어떻게 생겼나요?",
  phrases: [
    { en: "I live in a small studio apartment near the subway station.", ko: "지하철역 근처의 작은 원룸에 살아요." },
    { en: "It's not spacious, but it's cozy and well organized.", ko: "넓지는 않지만 아늑하고 잘 정리돼 있어요." },
    { en: "The first thing you notice is the big window next to my desk.", ko: "들어가면 제 책상 옆 큰 창문이 가장 먼저 눈에 들어와요." },
    { en: "I've decorated the wall with a calendar and some postcards.", ko: "벽에는 달력과 엽서 몇 장으로 꾸며 놨어요." },
    { en: "It's within walking distance of a convenience store and a cafe.", ko: "편의점과 카페가 걸어갈 거리에 있어요." }
  ],
  fillers: ["Well,", "Overall,", "What I like about it is", "To be more specific,"],
  skeleton: [
    { t: "0~5초", en: "I live in a small studio apartment near the subway station, and it's cozy rather than fancy.", ko: "한 문장 요약: 어디에, 어떤 느낌인지." },
    { t: "5~20초", en: "When you walk in, my desk is on the left right next to a big window, and my bed is on the right. The kitchen is small but enough for one person.", ko: "들어갔을 때 보이는 것 순서대로 (왼쪽/오른쪽/창문)." },
    { t: "20~35초", en: "I've put up a calendar and some postcards on the wall, and I keep the desk as clean as possible because I study there every day.", ko: "내가 꾸민 디테일 + 이유." },
    { t: "35~45초", en: "It's nothing special, but it's quiet and close to everything I need, so I really feel at home there.", ko: "마무리: 장점 한 줄." }
  ],
  model: {
    en: "I live in a small studio apartment near the subway station. It's not spacious, but it's cozy and well organized. When you walk in, my desk is on the left right next to a big window, and my bed is on the right. The kitchen is tiny, but it's enough for one person. I've put up a calendar and some postcards on the wall, and I keep the desk as clean as possible because I study there every day. The best part is that there's a convenience store and a cafe within walking distance. It's nothing special, but it's quiet and close to everything I need, so I really feel at home there.",
    ko: "지하철역 근처 작은 원룸에 살아요. 넓지는 않지만 아늑하고 정리정돈이 잘 돼 있어요. 들어가면 왼쪽에는 큰 창문 옆 책상이, 오른쪽에는 침대가 있어요. 주방은 작지만 혼자 쓰기엔 충분해요. 벽에는 달력과 엽서를 붙였고, 매일 공부하는 책상이라 최대한 깨끗하게 유지해요. 가장 좋은 점은 편의점과 카페가 걸어갈 거리에 있다는 거예요. 특별한 곳은 아니지만 조용하고 필요한 게 다 가까워서 정말 집처럼 편안해요."
  }
},
{
  id: "O04", topic: "home", slot: "묘사형 3~4번",
  qEn: "What do you like most about your neighborhood? Tell me about it in detail.",
  qKo: "동네에서 가장 마음에 드는 점은 무엇인가요? 자세히 말해 주세요.",
  phrases: [
    { en: "What I like most is how convenient the neighborhood is.", ko: "가장 마음에 드는 건 동네가 얼마나 편리한지예요." },
    { en: "There's a small park right around the corner where people jog in the morning.", ko: "모퉁이만 돌면 아침마다 사람들이 뛰는 작은 공원이 있어요." },
    { en: "The streets are safe and well lit, so walking home late at night doesn't bother me.", ko: "거리가 안전하고 가로등이 잘 돼 있어서 밤늦게 귀가해도 부담이 없어요." },
    { en: "It's a quiet residential area, but it's still close to busy downtown.", ko: "조용한 주거 지역이지만 번화가와도 가까워요." },
    { en: "There are plenty of small local restaurants that are reasonably priced.", ko: "가격이 합리적인 작은 동네 식당이 많아요." }
  ],
  fillers: ["Honestly,", "For example,", "Another thing is", "So yeah,"],
  skeleton: [
    { t: "0~5초", en: "What I like most about my neighborhood is that it's quiet but still super convenient.", ko: "결론 먼저: 조용한데 편리함." },
    { t: "5~20초", en: "There's a small park right around the corner where people jog in the morning, and a big supermarket is only five minutes away on foot.", ko: "장소 2개를 구체적으로." },
    { t: "20~35초", en: "The streets are safe and well lit, so walking home late at night doesn't bother me at all. Also, there are plenty of small local restaurants that are reasonably priced.", ko: "안전 + 식당 등 두 번째 이유." },
    { t: "35~45초", en: "That's why I've stayed in this area for a long time — it just makes my daily life easier.", ko: "마무리: 내 생활에 어떤 의미인지." }
  ],
  model: {
    en: "What I like most about my neighborhood is that it's quiet but still super convenient. There's a small park right around the corner where people jog in the morning, and a big supermarket is only five minutes away on foot. The streets are safe and well lit, so walking home late at night doesn't bother me at all. Also, there are plenty of small local restaurants that are reasonably priced — I never run out of options for dinner. Another thing is that the subway station is close, so getting anywhere in the city is easy. That's why I've stayed in this area for a long time; it just makes my daily life easier.",
    ko: "우리 동네의 가장 큰 장점은 조용하면서도 정말 편리하다는 거예요. 모퉁이만 돌면 아침마다 사람들이 뛰는 작은 공원이 있고, 큰 마트도 걸어서 5분이면 가요. 거리가 안전하고 가로등도 잘 돼 있어서 밤늦게 귀가해도 전혀 부담이 없어요. 또 가격이 합리적인 작은 동네 식당이 많아서 저녁 메뉴 고민이 없어요. 지하철역도 가까워서 도심 어디든 가기 쉬워요. 그래서 오랫동안 이 동네에 머물렀어요. 일상이 정말 편해지거든요."
  }
},
{
  id: "O05", topic: "home", slot: "묘사형 3~4번",
  qEn: "Is there anything you would like to change about your home? Why?",
  qKo: "지금 사는 곳에서 바꾸고 싶은 점이 있나요? 왜인가요?",
  phrases: [
    { en: "If I could change one thing, I'd make my room a little bigger.", ko: "하나만 바꿀 수 있다면 방을 조금 더 넓히고 싶어요." },
    { en: "I'd love to have a proper desk with more storage.", ko: "수납 공간이 더 많은 제대로 된 책상을 갖고 싶어요." },
    { en: "The biggest problem is that there's not enough space for my books.", ko: "가장 큰 문제는 책을 둘 공간이 부족하다는 거예요." },
    { en: "It's a bit noisy during the day because my window faces the street.", ko: "창문이 도로 쪽이라 낮에는 조금 시끄러워요." },
    { en: "If I had a bigger place, I could also have a small workout corner.", ko: "더 넓은 곳이라면 작은 운동 코너도 만들 수 있을 거예요." }
  ],
  fillers: ["Well,", "To be honest,", "The main reason is", "So, yeah,"],
  skeleton: [
    { t: "0~5초", en: "If I could change one thing about my home, I'd make it a little bigger — especially my room.", ko: "결론: 더 넓게." },
    { t: "5~20초", en: "The biggest problem is that there's not enough space for my books and notes. Right now they're stacked all over the floor.", ko: "문제 상황 구체 예시." },
    { t: "20~35초", en: "I'd love to have a proper desk with more storage. If I had a bigger place, I could also have a small workout corner and keep everything organized.", ko: "바라는 변화 + 그로 인한 좋은 점." },
    { t: "35~45초", en: "It's a small change, but I think a better space would make me more productive and less stressed.", ko: "마무리: 이유 요약." }
  ],
  model: {
    en: "If I could change one thing about my home, I'd make it a little bigger — especially my room. The biggest problem is that there's not enough space for my books and notes. Right now they're stacked all over the floor, and it makes the room feel messy. I'd love to have a proper desk with more storage, so I can put everything away after studying. Also, my window faces the street, so it's a bit noisy during the day. If I had a bigger place, I could have a small workout corner, too. It sounds like a small change, but I think a better space would make me more productive and less stressed.",
    ko: "하나만 바꿀 수 있다면 집을 조금 더 넓히고 싶어요. 특히 제 방요. 가장 큰 문제는 책과 노트를 둘 공간이 부족하다는 거예요. 지금은 바닥에 쌓여 있어서 방이 지저분해 보여요. 수납 공간이 더 많은 책상을 갖고 싶고, 공부가 끝나면 다 정리할 수 있으면 좋겠어요. 창문이 도로를 향해서 낮에는 조금 시끄럽기도 하구요. 더 넓다면 작은 운동 코너도 만들 수 있을 거예요. 작은 변화 같지만 더 나은 공간이 생산성을 높이고 스트레스를 줄여 줄 거라고 생각해요."
  }
},
{
  id: "O06", topic: "home", slot: "묘사형 3~4번",
  qEn: "Describe the room where you study. What is in it, and how do you use it?",
  qKo: "공부하는 방을 묘사해 주세요. 무엇이 있고, 어떻게 쓰는지 말해 주세요.",
  phrases: [
    { en: "My study room is simple — a desk, a chair, a bookshelf, and a lamp.", ko: "제 공부방은 단순해요. 책상, 의자, 책장, 스탠드가 전부예요." },
    { en: "Everything is arranged so that I can reach things without getting up.", ko: "일어나지 않고도 손이 닿도록 모든 걸 배치했어요." },
    { en: "I keep my phone in a drawer while I study.", ko: "공부할 때는 핸드폰을 서랍에 넣어 둬요." },
    { en: "I have a whiteboard on the wall for key formulas and deadlines.", ko: "벽에는 핵심 공식과 마감일을 적는 화이트보드가 있어요." },
    { en: "It's a small space, but it puts me in the mood to focus.", ko: "좁은 공간이지만 집중하게 만드는 분위기가 있어요." }
  ],
  fillers: ["Well,", "First of all,", "Another detail is", "All in all,"],
  skeleton: [
    { t: "0~5초", en: "My study room is pretty simple — just a desk, a chair, a bookshelf, and a lamp.", ko: "첫인상 요약." },
    { t: "5~20초", en: "The desk is right under the window. On the shelf next to it, I keep my textbooks, notes, and a small clock.", ko: "가구와 배치." },
    { t: "20~35초", en: "I have a whiteboard on the wall where I write key formulas and deadlines. I also keep my phone in a drawer so I don't get distracted.", ko: "나만의 규칙·도구로 디테일." },
    { t: "35~45초", en: "It's a small space, but it puts me in the mood to focus as soon as I sit down.", ko: "마무리: 공간이 주는 효과." }
  ],
  model: {
    en: "My study room is pretty simple — just a desk, a chair, a bookshelf, and a lamp. The desk is right under the window, so I get plenty of natural light in the morning. On the shelf next to it, I keep my textbooks, notes, and a small clock. I have a whiteboard on the wall where I write key formulas and deadlines, which helps me a lot. I also keep my phone in a drawer while I study, because otherwise I get distracted every five minutes. It's a small space, but it puts me in the mood to focus as soon as I sit down.",
    ko: "공부방은 단순해요. 책상, 의자, 책장, 스탠드가 전부예요. 책상은 창문 바로 아래 있어서 아침이면 자연광이 잘 들어와요. 옆 책장에는 교재, 노트, 작은 시계를 둬요. 벽에는 화이트보드가 있어서 핵심 공식과 마감일을 적는데 도움이 많이 돼요. 공부할 때는 핸드폰을 서랍에 넣어 둬요. 안 그러면 5분마다 딴짓을 하거든요. 좁은 공간이지만 앉기만 하면 집중할 수 있는 분위기가 나요."
  }
},
{
  id: "O07", topic: "health", slot: "습관형 5~6번",
  qEn: "What do you do to stay healthy? Tell me about your habits in detail.",
  qKo: "건강을 유지하기 위해 무엇을 하나요? 습관을 자세히 말해 주세요.",
  phrases: [
    { en: "I try to keep three basic habits: sleep, water, and movement.", ko: "수면, 물, 움직임 세 가지 기본 습관을 지키려고 해요." },
    { en: "I drink at least two liters of water a day and avoid late-night snacks.", ko: "하루에 물을 2리터 이상 마시고 야식은 피해요." },
    { en: "I work out about four times a week, usually in the evening.", ko: "주 4회 정도, 보통 저녁에 운동해요." },
    { en: "I've started going to bed before midnight to keep my energy up.", ko: "체력을 유지하려고 자정 전에 자려고 노력해요." },
    { en: "When I'm stressed, I take a twenty-minute walk instead of grabbing coffee.", ko: "스트레스를 받으면 커피 대신 20분 산책을 해요." }
  ],
  fillers: ["Well,", "For one thing,", "On top of that,", "So overall,"],
  skeleton: [
    { t: "0~5초", en: "To stay healthy, I focus on three simple things: sleep, water, and regular exercise.", ko: "키워드 3개로 결론." },
    { t: "5~20초", en: "First, I try to sleep at least seven hours and go to bed before midnight. I also drink about two liters of water a day and stay away from late-night snacks.", ko: "수면·식습관." },
    { t: "20~35초", en: "Second, I work out about four times a week, usually in the evening. Even on busy days, I do a short twenty-minute stretch or a walk.", ko: "운동 + 바쁜 날 대안." },
    { t: "35~45초", en: "These habits aren't anything special, but they keep me energized and focused throughout the day.", ko: "마무리." }
  ],
  model: {
    en: "To stay healthy, I focus on three simple things: sleep, water, and regular exercise. First, I try to sleep at least seven hours and go to bed before midnight, because if I don't, I can't concentrate the next day. I also drink about two liters of water a day and stay away from late-night snacks. Second, I work out about four times a week, usually in the evening. Even on busy days, I do a short twenty-minute stretch or a walk, so I never really skip it. These habits aren't anything special, but they keep me energized and focused throughout the day.",
    ko: "건강을 유지하려고 수면, 물, 규칙적인 운동 세 가지에 집중해요. 먼저 최소 7시간 자려고 하고 자정 전에 자요. 안 그러면 다음 날 집중이 안 되거든요. 물은 하루 2리터 정도 마시고 야식은 멀리해요. 두 번째로 주 4회 정도, 보통 저녁에 운동을 해요. 바쁜 날에도 20분 정도 스트레칭이나 산책은 꼭 해서 거의 건너뛰지 않아요. 특별한 건 아니지만 이런 습관이 하루 종일 힘 있고 집중하게 해 줘요."
  }
},
{
  id: "O08", topic: "health", slot: "습관형 5~6번",
  qEn: "Tell me about your exercise routine. What do you do, and when?",
  qKo: "운동 루틴을 말해 주세요. 무엇을, 언제 하는지요?",
  phrases: [
    { en: "I usually work out in the evening, around eight, after I finish studying.", ko: "보통 공부가 끝난 저녁 8시쯤 운동해요." },
    { en: "I start with ten minutes on the treadmill to warm up.", ko: "러닝머신 10분으로 몸을 풀며 시작해요." },
    { en: "Then I do about forty minutes of strength training, mostly upper body and core.", ko: "그다음 40분 정도 상체와 코어 위주의 근력 운동을 해요." },
    { en: "I finish with stretching so I don't get sore the next day.", ko: "다음 날 근육통이 없도록 스트레칭으로 마무리해요." },
    { en: "I aim for four sessions a week, but I don't beat myself up if I miss one.", ko: "주 4회를 목표로 하지만 하루 빠져도 자책하지 않아요." }
  ],
  fillers: ["Well,", "To start with,", "After that,", "That's pretty much it,"],
  skeleton: [
    { t: "0~5초", en: "I work out four times a week, usually around eight in the evening after I finish studying.", ko: "언제·얼마나 자주." },
    { t: "5~20초", en: "I start with ten minutes on the treadmill to warm up. Then I do about forty minutes of strength training — mostly upper body and core exercises.", ko: "순서대로 1: 워밍업 → 근력." },
    { t: "20~35초", en: "I usually do three sets of push-ups, dumbbell rows, and planks. I finish with stretching so I don't get sore the next day.", ko: "구체 종목·세트 + 마무리." },
    { t: "35~45초", en: "Four sessions a week is my goal, and it's the part of my day when I completely forget about studying.", ko: "마무리: 목표 + 느낌." }
  ],
  model: {
    en: "I work out four times a week, usually around eight in the evening after I finish studying. I start with ten minutes on the treadmill to warm up. Then I do about forty minutes of strength training, mostly upper body and core exercises. I usually do three sets of push-ups, dumbbell rows, and planks. I finish with stretching so I don't get sore the next day. Four sessions a week is my goal, and I try not to beat myself up if I miss one. Honestly, it's the part of my day when I completely forget about studying and just focus on my body.",
    ko: "주 4회, 보통 공부가 끝난 저녁 8시쯤 운동해요. 러닝머신 10분으로 몸을 풀며 시작하고, 그다음 40분 정도 상체와 코어 위주의 근력 운동을 해요. 푸시업, 덤벨 로우, 플랭크를 보통 3세트씩 해요. 다음 날 근육통이 없도록 스트레칭으로 마무리하구요. 주 4회가 목표이고 하루 빠져도 자책하지 않으려고 해요. 솔직히 운동할 때는 공부를 완전히 잊고 몸에만 집중하는 시간이에요."
  }
},
{
  id: "O09", topic: "health", slot: "경험형 7~10번",
  qEn: "Tell me about a time when you tried a new kind of exercise. How did it go?",
  qKo: "새로운 운동을 처음 해 본 경험을 말해 주세요. 어땠나요?",
  phrases: [
    { en: "Last winter, I tried indoor climbing for the first time with a friend.", ko: "작년 겨울 친구와 처음으로 실내 클라이밍을 해 봤어요." },
    { en: "At first, I was nervous because I'm afraid of heights.", ko: "처음에는 고소공포증이 있어서 긴장됐어요." },
    { en: "The instructor taught me how to check the rope and how to hold the wall.", ko: "강사님이 로프 확인법과 벽 잡는 법을 알려 주셨어요." },
    { en: "I kept falling at the beginning, but I made it to the top on my fifth try.", ko: "처음에는 계속 떨어졌지만 다섯 번째에 꼭대기까지 갔어요." },
    { en: "It turned out to be a great workout for my arms and core.", ko: "팔과 코어에 정말 좋은 운동이었어요." }
  ],
  fillers: ["Well,", "At first,", "But then,", "In the end,"],
  skeleton: [
    { t: "0~5초", en: "About a year ago, I tried indoor climbing for the first time with a friend.", ko: "언제·무엇을·누구와." },
    { t: "5~20초", en: "At first, I was really nervous because I'm afraid of heights. The instructor taught me how to check the rope and how to hold the wall safely.", ko: "처음 느낌 + 배운 것." },
    { t: "20~35초", en: "I kept falling at the beginning, but I didn't give up. On my fifth try, I finally made it to the top, and my friend cheered for me.", ko: "어려움 → 노력 → 결과." },
    { t: "35~45초", en: "It turned out to be a great workout for my arms and core, and now I want to try it again.", ko: "배운 점·다음 계획." }
  ],
  model: {
    en: "About a year ago, I tried indoor climbing for the first time with a friend. At first, I was really nervous because I'm afraid of heights. The instructor taught me how to check the rope and how to hold the wall safely. I kept falling at the beginning, and my arms got tired so fast, but I didn't give up. On my fifth try, I finally made it to the top, and my friend cheered for me. It turned out to be a great workout for my arms and core, and it also taught me that I can do things I'm scared of if I just keep trying.",
    ko: "약 1년 전 친구와 처음으로 실내 클라이밍을 해 봤어요. 처음에는 고소공포증 때문에 정말 긴장했어요. 강사님이 로프를 확인하는 법과 벽을 안전하게 잡는 법을 알려 주셨어요. 초반에는 계속 떨어지고 팔도 금방 지쳤지만 포기하지 않았어요. 다섯 번째 시도에서 마침내 꼭대기에 올랐고 친구가 응원해 줬어요. 팔과 코어에 정말 좋은 운동이었고, 계속 해 보면 무서운 일도 해낼 수 있다는 걸 배웠어요."
  }
},
{
  id: "O10", topic: "health", slot: "비교·경험형 7~10번",
  qEn: "Have you ever had a hard time keeping an exercise routine? Tell me about that experience.",
  qKo: "운동 루틴을 유지하기 힘들었던 적이 있나요? 그 경험을 말해 주세요.",
  phrases: [
    { en: "There was a period when I stopped working out for almost three months.", ko: "거의 3개월 동안 운동을 쉰 적이 있어요." },
    { en: "I was so busy that I kept telling myself I'd start tomorrow.", ko: "너무 바빠서 내일부터 하겠다고 계속 미뤘어요." },
    { en: "The hardest part was getting back into the habit, not the workout itself.", ko: "가장 힘든 건 운동 자체가 아니라 습관으로 되돌리는 일이었어요." },
    { en: "What helped me was starting small — just fifteen minutes at home.", ko: "도움이 된 건 작게 시작하는 것이었어요. 집에서 15분만요." },
    { en: "I put my gym clothes next to my desk so I'd see them every evening.", ko: "매일 저녁 눈에 띄도록 운동복을 책상 옆에 둬요." }
  ],
  fillers: ["Well,", "The thing is,", "What helped me was", "Looking back,"],
  skeleton: [
    { t: "0~5초", en: "Yes, actually. About a year ago, I stopped working out for almost three months.", ko: "경험 유무 + 기간." },
    { t: "5~20초", en: "I was so busy that I kept telling myself I'd start tomorrow. The longer I waited, the harder it got to go back.", ko: "원인 + 악순환." },
    { t: "20~35초", en: "So I started really small — just fifteen minutes at home. I also put my gym clothes next to my desk and worked out right after dinner, before I could make excuses.", ko: "해결 행동 2가지." },
    { t: "35~45초", en: "After two weeks, it became automatic again. Looking back, I learned that consistency matters more than intensity.", ko: "결과 + 배운 점." }
  ],
  model: {
    en: "Yes, actually. About a year ago, I stopped working out for almost three months. I was so busy that I kept telling myself I'd start tomorrow, and the longer I waited, the harder it got to go back. The hardest part was getting back into the habit, not the workout itself. So I started really small — just fifteen minutes at home. I also put my gym clothes next to my desk so I'd see them every evening, and I worked out right after dinner before I could make excuses. After two weeks, it became automatic again. Looking back, I learned that consistency matters more than intensity.",
    ko: "네, 1년 전쯤 거의 3개월을 운동 없이 보냈어요. 너무 바빠서 내일부터 하겠다고 계속 미뤘고, 기다릴수록 다시 시작하기가 더 어려워졌어요. 가장 힘든 건 운동 자체가 아니라 습관으로 돌아가는 일이었어요. 그래서 아주 작게, 집에서 15분만 시작했어요. 운동복을 책상 옆에 두어 매일 저녁 눈에 띄게 하고, 변명하기 전에 저녁 직후에 운동했어요. 2주 뒤에는 다시 자동으로 하게 됐어요. 돌이켜 보면 강도보다 꾸준함이 더 중요하다는 걸 배웠어요."
  }
},
{
  id: "O11", topic: "food", slot: "묘사형 3~4번",
  qEn: "Tell me about your favorite restaurant. What kind of place is it, and what do you usually order?",
  qKo: "가장 좋아하는 식당을 말해 주세요. 어떤 곳이고, 보통 무엇을 주문하나요?",
  phrases: [
    { en: "My favorite restaurant is a small family-run place near my home.", ko: "가장 좋아하는 식당은 집 근처의 작은 가정식 식당이에요." },
    { en: "It only has about ten tables, so there's always a short wait at lunch.", ko: "테이블이 10개 정도라 점심에는 늘 잠깐 기다려야 해요." },
    { en: "I usually order their grilled fish set, which comes with rice and six side dishes.", ko: "보통 생선구이 정식을 주문하는데, 밥과 반찬 여섯 가지가 나와요." },
    { en: "The owner always greets us like family.", ko: "사장님이 늘 가족처럼 맞아 주세요." },
    { en: "It's affordable, filling, and never disappoints.", ko: "가격이 착하고 배부르고 한 번도 실망시킨 적이 없어요." }
  ],
  fillers: ["Well,", "What's great about it is", "As for the food,", "So yeah,"],
  skeleton: [
    { t: "0~5초", en: "My favorite restaurant is a small family-run place near my home that serves home-style Korean food.", ko: "위치·종류·규모." },
    { t: "5~20초", en: "It only has about ten tables, so there's always a short wait at lunch. The inside is simple but really clean, and the owner always greets us like family.", ko: "분위기·외관." },
    { t: "20~35초", en: "I usually order their grilled fish set, which comes with rice, soup, and six side dishes. The fish is crispy outside and soft inside.", ko: "대표 메뉴 묘사." },
    { t: "35~45초", en: "It's affordable, filling, and never disappoints, so I take my friends there whenever they visit.", ko: "마무리: 왜 좋아하는지." }
  ],
  model: {
    en: "My favorite restaurant is a small family-run place near my home that serves home-style Korean food. It only has about ten tables, so there's always a short wait at lunch. The inside is simple but really clean, and the owner always greets us like family. I usually order their grilled fish set, which comes with rice, soup, and six side dishes. The fish is crispy on the outside and soft on the inside, and the side dishes change every day. It's affordable, filling, and never disappoints, so I take my friends there whenever they visit.",
    ko: "가장 좋아하는 식당은 집 근처의 작은 가정식 한식집이에요. 테이블이 10개 정도라 점심에는 늘 잠깐 기다려요. 내부는 단출하지만 정말 깨끗하고, 사장님이 늘 가족처럼 맞아 주세요. 저는 보통 생선구이 정식을 시키는데 밥, 국, 반찬 여섯 가지가 나와요. 생선은 겉은 바삭하고 속은 부드럽고 반찬은 매일 바뀌어요. 가격도 착하고 배부르고 한 번도 실망시킨 적이 없어서 친구가 오면 늘 그곳에 데려가요."
  }
},
{
  id: "O12", topic: "food", slot: "경험형 7~10번",
  qEn: "Tell me about a memorable meal you had. Who were you with, and why was it special?",
  qKo: "기억에 남는 식사를 말해 주세요. 누구와 함께였고, 왜 특별했나요?",
  phrases: [
    { en: "The most memorable meal I've had was a dinner with my family last winter.", ko: "가장 기억에 남는 식사는 작년 겨울 가족과의 저녁이었어요." },
    { en: "We went to a small seafood restaurant by the sea.", ko: "바닷가의 작은 해산물 식당에 갔어요." },
    { en: "Everything was fresh and simply cooked, but the flavors were amazing.", ko: "모든 재료가 신선하고 조리법은 단순했는데 맛이 정말 좋았어요." },
    { en: "We talked for almost three hours without checking our phones.", ko: "핸드폰도 보지 않고 거의 3시간을 이야기했어요." },
    { en: "It was a reminder that good food is really about the people around the table.", ko: "좋은 음식은 결국 함께하는 사람이 중요하다는 걸 느꼈어요." }
  ],
  fillers: ["Well,", "What made it special was", "I remember that", "All in all,"],
  skeleton: [
    { t: "0~5초", en: "The most memorable meal I've had was a dinner with my family last winter at a small seafood restaurant by the sea.", ko: "언제·누구와·어디서." },
    { t: "5~20초", en: "We ordered grilled fish, spicy seafood stew, and a plate of raw fish. Everything was fresh and simply cooked, but the flavors were amazing.", ko: "무엇을 먹었는지 묘사." },
    { t: "20~35초", en: "The best part was the atmosphere. We talked for almost three hours, laughing and sharing old stories without checking our phones.", ko: "분위기·감정." },
    { t: "35~45초", en: "It was a reminder that a good meal is really about the people around the table, not just the food.", ko: "왜 특별했는지." }
  ],
  model: {
    en: "The most memorable meal I've had was a dinner with my family last winter at a small seafood restaurant by the sea. We ordered grilled fish, spicy seafood stew, and a plate of raw fish. Everything was fresh and simply cooked, but the flavors were amazing. The best part was the atmosphere. We talked for almost three hours, laughing and sharing old stories without checking our phones. We even stayed until the owner started closing up. It was a reminder that a good meal is really about the people around the table, not just the food.",
    ko: "가장 기억에 남는 식사는 작년 겨울 가족과 바닷가 작은 해산물 식당에서 한 저녁이에요. 생선구이, 매운 해물탕, 회 한 접시를 주문했어요. 모든 재료가 신선하고 조리법은 단순했는데 맛이 정말 좋았어요. 가장 좋았던 건 분위기였어요. 핸드폰을 보지도 않고 거의 3시간을 웃으며 옛날 이야기를 나눴어요. 사장님이 가게를 닫기 시작할 때까지 있었어요. 좋은 식사는 음식만이 아니라 함께 앉은 사람들이 더 중요하다는 걸 느꼈어요."
  }
},
{
  id: "O13", topic: "food", slot: "습관형 5~6번",
  qEn: "How do you usually decide where to eat out? Tell me about the way you choose.",
  qKo: "외식할 곳을 보통 어떻게 정하나요? 고르는 기준을 말해 주세요.",
  phrases: [
    { en: "I usually check a map app for reviews and photos before I decide.", ko: "정하기 전에 지도 앱에서 리뷰와 사진을 확인해요." },
    { en: "The first thing I look at is whether the menu is healthy and reasonably priced.", ko: "가장 먼저 메뉴가 건강하고 가격이 합리적인지 봐요." },
    { en: "I don't like waiting in line, so I tend to avoid crowded places.", ko: "줄 서는 걸 싫어해서 붐비는 곳은 피하는 편이에요." },
    { en: "If I'm eating with friends, I ask them what they're in the mood for first.", ko: "친구와 먹을 때는 먼저 뭐가 땡기는지 물어봐요." },
    { en: "I often go back to places I already trust instead of trying somewhere new.", ko: "새 곳을 도전하기보다 이미 믿는 곳에 자주 돌아가요." }
  ],
  fillers: ["Usually,", "First of all,", "The thing is,", "So in the end,"],
  skeleton: [
    { t: "0~5초", en: "When I decide where to eat out, I usually follow three steps: reviews, price, and distance.", ko: "기준 3개로 결론." },
    { t: "5~20초", en: "First, I check a map app for reviews and photos. I look at the menu first — I want something healthy and not too expensive.", ko: "리뷰·메뉴 기준." },
    { t: "20~35초", en: "Second, I don't like waiting in line, so I avoid crowded places. And if I'm eating with friends, I ask them what they're in the mood for first.", ko: "두 번째·세 번째 기준 + 예시." },
    { t: "35~45초", en: "In the end, I'd rather go to a place I already trust than take a risk and be disappointed.", ko: "결론: 신뢰하는 곳 우선." }
  ],
  model: {
    en: "When I decide where to eat out, I usually follow three steps: reviews, price, and distance. First, I check a map app for reviews and photos. I look at the menu first, because I want something healthy and not too expensive. Second, I don't like waiting in line, so I tend to avoid crowded places, especially at lunchtime. And if I'm eating with friends, I ask them what they're in the mood for before I suggest anything. In the end, I'd rather go to a place I already trust than take a risk and be disappointed.",
    ko: "외식할 곳을 정할 때 보통 리뷰, 가격, 거리 세 가지를 따져요. 먼저 지도 앱에서 리뷰와 사진을 확인해요. 건강하고 너무 비싸지 않은 걸 원해서 메뉴를 먼저 봐요. 둘째, 줄 서는 걸 싫어해서 특히 점심에는 붐비는 곳을 피해요. 친구와 먹을 때는 뭘 제안하기 전에 뭐가 땡기는지 먼저 물어봐요. 결국엔 위험을 감수하고 실망하느니 이미 믿는 곳에 가는 편이에요."
  }
},
{
  id: "O14", topic: "food", slot: "묘사형 3~4번",
  qEn: "Tell me about a cafe you often visit. What do you usually do there?",
  qKo: "자주 가는 카페를 말해 주세요. 그곳에서 보통 무엇을 하나요?",
  phrases: [
    { en: "There's a small cafe around the corner from my place that I visit almost every day.", ko: "집 모퉁이를 돌면 작은 카페가 있는데 거의 매일 가요." },
    { en: "It has warm lighting, wooden tables, and quiet jazz music.", ko: "따뜻한 조명, 나무 테이블, 잔잔한 재즈 음악이 있어요." },
    { en: "I always order an iced Americano and sit by the window.", ko: "항상 아이스 아메리카노를 주문하고 창가에 앉아요." },
    { en: "It's where I do most of my studying, so the owner knows my order.", ko: "공부를 가장 많이 하는 곳이라 사장님이 제 주문을 다 알아요." },
    { en: "It feels like a second office to me.", ko: "저에게는 제2의 사무실 같은 곳이에요." }
  ],
  fillers: ["Well,", "What I love about it is", "As for me,", "So yeah,"],
  skeleton: [
    { t: "0~5초", en: "There's a small cafe around the corner from my place that I visit almost every day.", ko: "위치·빈도." },
    { t: "5~20초", en: "It has warm lighting, wooden tables, and quiet jazz music. It's not fancy, but it's cozy and the seats are comfortable.", ko: "인테리어·분위기 묘사." },
    { t: "20~35초", en: "I always order an iced Americano and sit by the window. I usually study there for two or three hours, or meet a friend for a quick chat.", ko: "무엇을 하는지 + 주문." },
    { t: "35~45초", en: "The owner knows my order now, and honestly it feels like a second office to me.", ko: "마무리: 나에게 어떤 곳인지." }
  ],
  model: {
    en: "There's a small cafe around the corner from my place that I visit almost every day. It has warm lighting, wooden tables, and quiet jazz music. It's not fancy, but it's cozy and the seats are comfortable. I always order an iced Americano and sit by the window. I usually study there for two or three hours, or meet a friend for a quick chat. Since I go there so often, the owner knows my order and always saves my seat. Honestly, it feels like a second office to me.",
    ko: "집 모퉁이를 돌면 작은 카페가 있는데 거의 매일 가요. 따뜻한 조명, 나무 테이블, 잔잔한 재즈 음악이 있어요. 고급스럽진 않지만 아늑하고 의자가 편해요. 항상 아이스 아메리카노를 주문하고 창가에 앉아요. 보통 두세 시간 공부하거나 친구와 짧게 이야기해요. 자주 가다 보니 사장님이 제 주문을 다 알고 늘 자리를 남겨 주세요. 솔직히 저에게는 제2의 사무실 같은 곳이에요."
  }
},
{
  id: "O15", topic: "food", slot: "습관형 5~6번",
  qEn: "Tell me about a dish you can cook well. How did you learn to make it?",
  qKo: "잘 만드는 요리를 말해 주세요. 어떻게 배웠나요?",
  phrases: [
    { en: "The dish I cook best is kimchi stew with tofu and pork.", ko: "제가 가장 잘하는 요리는 두부와 돼지고기를 넣은 김치찌개예요." },
    { en: "I learned it from my mom, and I've made it so many times that I don't need a recipe.", ko: "엄마에게 배웠고 너무 여러 번 만들어서 레시피가 필요 없어요." },
    { en: "The secret is to stir-fry the kimchi for a few minutes before adding water.", ko: "비결은 물을 넣기 전에 김치를 몇 분 볶는 거예요." },
    { en: "It takes about twenty minutes, and it's perfect for a quick dinner.", ko: "20분 정도면 되고 간단한 저녁으로 딱이에요." },
    { en: "My friends often ask me to make it when they come over.", ko: "친구들이 놀러 오면 자주 해 달라고 해요." }
  ],
  fillers: ["Well,", "First of all,", "The secret is", "So yeah,"],
  skeleton: [
    { t: "0~5초", en: "The dish I cook best is kimchi stew with tofu and pork.", ko: "요리 이름 먼저." },
    { t: "5~20초", en: "I learned it from my mom. I've made it so many times that I don't need a recipe anymore.", ko: "어떻게 배웠는지." },
    { t: "20~35초", en: "First, I stir-fry the kimchi with pork for a few minutes, then I add water and tofu and let it simmer. The secret is stir-frying the kimchi first — it makes the soup richer.", ko: "조리 순서 + 비결." },
    { t: "35~45초", en: "It takes about twenty minutes, and it's perfect for a quick dinner. My friends often ask me to make it when they come over.", ko: "시간·반응 마무리." }
  ],
  model: {
    en: "The dish I cook best is kimchi stew with tofu and pork. I learned it from my mom, and I've made it so many times that I don't need a recipe anymore. First, I stir-fry the kimchi with pork for a few minutes, then I add water and tofu and let it simmer for about fifteen minutes. The secret is stir-frying the kimchi first, because it makes the soup richer and deeper. It takes about twenty minutes in total, and it's perfect for a quick dinner. My friends often ask me to make it when they come over.",
    ko: "제가 가장 잘하는 요리는 두부와 돼지고기를 넣은 김치찌개예요. 엄마에게 배웠고 너무 여러 번 만들어서 이제 레시피가 필요 없어요. 먼저 김치와 돼지고기를 몇 분 볶고 물과 두부를 넣고 15분 정도 끓여요. 비결은 김치를 먼저 볶는 것인데 국물이 더 진하고 깊어져요. 총 20분이면 되고 간단한 저녁으로 딱이에요. 친구들이 놀러 오면 자주 해 달라고 해요."
  }
},
{
  id: "O16", topic: "travel", slot: "경험형 7~10번",
  qEn: "Tell me about a trip you took recently. Where did you go, and what did you do?",
  qKo: "최근에 다녀온 여행을 말해 주세요. 어디에 가서 무엇을 했나요?",
  phrases: [
    { en: "Last summer, I went on a three-day trip to a coastal city with two close friends.", ko: "작년 여름 친한 친구 둘과 해안 도시로 3일 여행을 다녀왔어요." },
    { en: "We stayed at a small guesthouse near the beach.", ko: "해변 근처 작은 게스트하우스에 묵었어요." },
    { en: "We spent the mornings walking along the shore and the evenings trying local seafood.", ko: "오전에는 해변을 걷고 저녁에는 현지 해산물을 먹었어요." },
    { en: "The highlight was watching the sunrise from a hill.", ko: "하이라이트는 언덕에서 일출을 본 거였어요." },
    { en: "It was short, but it recharged me completely.", ko: "짧았지만 완전히 재충전이 됐어요." }
  ],
  fillers: ["Well,", "On the first day,", "The best part was", "Overall,"],
  skeleton: [
    { t: "0~5초", en: "Last summer, I went on a three-day trip to a coastal city with two close friends.", ko: "언제·어디·누구와·얼마나." },
    { t: "5~20초", en: "We stayed at a small guesthouse near the beach. On the first day, we walked around the market and tried local seafood.", ko: "첫째 날 + 숙소." },
    { t: "20~35초", en: "The next morning, we woke up early and watched the sunrise from a hill. The view was so beautiful that nobody said anything for a few minutes.", ko: "하이라이트 장면." },
    { t: "35~45초", en: "It was a short trip, but it recharged me completely and gave us great memories.", ko: "마무리: 느낌." }
  ],
  model: {
    en: "Last summer, I went on a three-day trip to a coastal city with two close friends. We stayed at a small guesthouse near the beach. On the first day, we walked around a local market and tried fresh seafood. The next morning, we woke up early and watched the sunrise from a hill — the view was so beautiful that nobody said anything for a few minutes. On the last day, we rented bikes and rode along the shore. It was a short trip, but it recharged me completely and gave us great memories.",
    ko: "작년 여름 친한 친구 둘과 해안 도시로 3일 여행을 다녀왔어요. 해변 근처 작은 게스트하우스에 묵었어요. 첫날에는 현지 시장을 둘러보고 신선한 해산물을 먹었어요. 다음 날 아침 일찍 일어나 언덕에서 일출을 봤는데, 너무 아름다워서 몇 분 동안 아무도 말이 없었어요. 마지막 날에는 자전거를 빌려 해변을 따라 달렸어요. 짧은 여행이었지만 완전히 재충전됐고 좋은 추억이 됐어요."
  }
},
{
  id: "O17", topic: "travel", slot: "습관형 5~6번",
  qEn: "What do you usually do before you go on a trip? Tell me about your preparation.",
  qKo: "여행 가기 전에 보통 무엇을 하나요? 준비 과정을 말해 주세요.",
  phrases: [
    { en: "Before a trip, I always make a checklist on my phone.", ko: "여행 전에는 항상 핸드폰에 체크리스트를 만들어요." },
    { en: "I book the hotel first, then I look up restaurants and places to visit.", ko: "호텔을 먼저 예약하고 그다음 식당과 갈 곳을 찾아봐요." },
    { en: "I pack light, so I start packing two days in advance.", ko: "짐을 가볍게 싸는 편이라 이틀 전부터 짐을 싸요." },
    { en: "I download an offline map and check the weather forecast.", ko: "오프라인 지도를 받고 날씨 예보를 확인해요." },
    { en: "I also exchange some cash in case cards don't work.", ko: "카드가 안 될 경우를 대비해 현금도 조금 바꿔요." }
  ],
  fillers: ["Usually,", "First,", "Then,", "Before I leave,"],
  skeleton: [
    { t: "0~5초", en: "Before a trip, I always follow a small routine: plan, book, and pack.", ko: "3단계로 결론." },
    { t: "5~20초", en: "First, I decide the dates and budget, and I book the hotel right away. Then I look up restaurants and places to visit on a map app and save them.", ko: "계획·예약." },
    { t: "20~35초", en: "Two days before the trip, I start packing. I pack light, and I download an offline map and check the weather forecast.", ko: "짐·준비물." },
    { t: "35~45초", en: "The night before, I set an early alarm and double-check my wallet and passport. Then I'm ready to go.", ko: "전날 마무리." }
  ],
  model: {
    en: "Before a trip, I always follow a small routine: plan, book, and pack. First, I decide the dates and budget, and I book the hotel right away. Then I look up restaurants and places to visit on a map app and save them in a list. Two days before the trip, I start packing. I pack light, so I only take the essentials. I also download an offline map and check the weather forecast, because the weather can change my plans. The night before, I set an early alarm and double-check my wallet and passport. That way, I can just relax and enjoy the trip.",
    ko: "여행 전에는 항상 계획, 예약, 짐 싸기 순서를 따라요. 먼저 날짜와 예산을 정하고 호텔을 바로 예약해요. 그다음 지도 앱에서 식당과 갈 곳을 찾아 목록에 저장해요. 이틀 전부터 짐을 싸는데 가볍게, 꼭 필요한 것만 챙겨요. 오프라인 지도도 받고 날씨 예보도 확인해요. 날씨에 따라 계획이 바뀔 수 있으니까요. 전날 밤에는 알람을 일찍 맞추고 지갑과 여권을 다시 확인해요. 그래야 여행을 편하게 즐길 수 있어요."
  }
},
{
  id: "O18", topic: "travel", slot: "묘사·계획형 5~6번",
  qEn: "Where would you like to travel in the future? Why do you want to go there?",
  qKo: "앞으로 어디로 여행하고 싶나요? 왜 그곳에 가고 싶은가요?",
  phrases: [
    { en: "If I get the chance, I'd love to visit Portugal, especially Lisbon.", ko: "기회가 된다면 포르투갈, 특히 리스본에 가 보고 싶어요." },
    { en: "I'm drawn to the mix of old streets and the ocean.", ko: "오래된 거리와 바다가 어우러진 모습에 끌려요." },
    { en: "I've seen so many photos of yellow trams running through narrow streets.", ko: "좁은 골목을 달리는 노란 트램 사진을 너무 많이 봤어요." },
    { en: "I'd like to try local seafood and listen to live fado music.", ko: "현지 해산물을 먹고 라이브 파두 음악도 들어 보고 싶어요." },
    { en: "I'm saving up for it little by little.", ko: "조금씩 저축하고 있어요." }
  ],
  fillers: ["Well,", "What attracts me most is", "Also,", "So hopefully,"],
  skeleton: [
    { t: "0~5초", en: "If I get the chance, I'd love to visit Portugal — especially Lisbon.", ko: "목적지 결론." },
    { t: "5~20초", en: "I'm drawn to the mix of old streets and the ocean. I've seen so many photos of yellow trams running through narrow streets, and it looks so charming.", ko: "왜: 풍경·매력." },
    { t: "20~35초", en: "I'd also like to try local seafood and listen to live fado music in a small bar. It seems like a place where I can slow down.", ko: "하고 싶은 일 2가지." },
    { t: "35~45초", en: "I'm saving up for it little by little, so hopefully I can go there within a couple of years.", ko: "계획 마무리." }
  ],
  model: {
    en: "If I get the chance, I'd love to visit Portugal, especially Lisbon. I'm drawn to the mix of old streets and the ocean. I've seen so many photos of yellow trams running through narrow streets, and it looks so charming. I'd also like to try local seafood and listen to live fado music in a small bar. It seems like a place where I can slow down and enjoy the moment. I'm saving up for it little by little, and I'm also practicing basic phrases so I can talk to locals. Hopefully, I can go there within a couple of years.",
    ko: "기회가 된다면 포르투갈, 특히 리스본에 가 보고 싶어요. 오래된 거리와 바다가 어우러진 모습에 끌려요. 좁은 골목을 달리는 노란 트램 사진을 정말 많이 봤는데 너무 매력적으로 보여요. 현지 해산물도 먹고 작은 바에서 라이브 파두 음악도 들어 보고 싶어요. 잠시 속도를 늦추고 순간을 즐길 수 있는 곳 같아요. 조금씩 저축하고 있고 현지인과 이야기할 수 있게 기초 회화도 연습하고 있어요. 2년 안에 갈 수 있으면 좋겠어요."
  }
}
]);
