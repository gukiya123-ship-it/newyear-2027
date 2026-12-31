/* OPIc IH 스피킹 뱅크 19~36 */
window.OPIC_BANK = (window.OPIC_BANK || []).concat([
{
  id: "O19", topic: "travel", slot: "비교·경험형 7~10번",
  qEn: "Who do you usually travel with? Tell me about a trip you took with that person or group.",
  qKo: "보통 누구와 여행하나요? 그 사람(들)과 다녀온 여행을 말해 주세요.",
  phrases: [
    { en: "I usually travel with a small group of close friends — usually two or three people.", ko: "보통 친한 친구 두세 명의 작은 그룹과 여행해요." },
    { en: "We have similar tastes, so planning together is easy.", ko: "취향이 비슷해서 함께 계획하기가 쉬워요." },
    { en: "Two winters ago, we took a four-day trip to a mountain town.", ko: "2년 전 겨울에 산간 마을로 4일 여행을 갔어요." },
    { en: "We shared a small cabin and cooked dinner together every night.", ko: "작은 오두막을 같이 쓰고 매일 밤 함께 저녁을 해 먹었어요." },
    { en: "Traveling with them feels like a short break from real life.", ko: "그들과의 여행은 현실에서 잠깐 벗어나는 기분이에요." }
  ],
  fillers: ["Well,", "For example,", "What I liked most was", "So yeah,"],
  skeleton: [
    { t: "0~5초", en: "I usually travel with a small group of close friends — usually two or three people.", ko: "누구와, 몇 명." },
    { t: "5~20초", en: "We have similar tastes, so planning together is easy. Two winters ago, we took a four-day trip to a mountain town.", ko: "왜 편한지 + 구체적 여행." },
    { t: "20~35초", en: "We shared a small cabin and cooked dinner together every night. One evening it snowed, and we just watched it from the porch with hot tea.", ko: "기억에 남는 장면." },
    { t: "35~45초", en: "Traveling with them feels like a short break from real life, and those memories keep us close.", ko: "마무리: 의미." }
  ],
  model: {
    en: "I usually travel with a small group of close friends — usually two or three people. We have similar tastes, so planning together is easy. Two winters ago, we took a four-day trip to a mountain town. We shared a small cabin and cooked dinner together every night. One evening it snowed heavily, and we just watched it from the porch with hot tea. We didn't do anything special, but that night is still my favorite memory. Traveling with them feels like a short break from real life, and those memories keep us close.",
    ko: "보통 친한 친구 두세 명과 여행해요. 취향이 비슷해서 함께 계획하기 쉬워요. 2년 전 겨울에는 산간 마을로 4일 여행을 갔어요. 작은 오두막을 같이 쓰고 매일 밤 함께 저녁을 해 먹었어요. 어느 저녁엔 눈이 많이 와서 따뜻한 차를 마시며 현관에서 눈을 바라보기만 했어요. 특별한 걸 한 건 없지만 그 밤이 여전히 최고의 기억이에요. 그들과의 여행은 현실에서 잠깐 벗어나는 기분이 들고, 그 기억이 우리를 가깝게 해 줘요."
  }
},
{
  id: "O20", topic: "tech", slot: "묘사형 3~4번",
  qEn: "Tell me about a piece of technology you use every day. What is it, and how do you use it?",
  qKo: "매일 쓰는 기술 기기를 말해 주세요. 무엇이고, 어떻게 쓰나요?",
  phrases: [
    { en: "The device I use most is my tablet, and I carry it with me everywhere.", ko: "제가 가장 많이 쓰는 기기는 태블릿이고 어디든 들고 다녀요." },
    { en: "I use it to take notes, review lecture slides, and watch online classes.", ko: "필기를 하고, 강의 슬라이드를 복습하고, 온라인 강의를 볼 때 써요." },
    { en: "I also like using a stylus to write directly on the screen.", ko: "스타일러스로 화면에 직접 쓰는 것도 좋아해요." },
    { en: "It has replaced almost all of my paper notebooks.", ko: "거의 모든 종이 노트를 대체했어요." },
    { en: "Without it, my study routine would fall apart.", ko: "이게 없으면 공부 루틴이 무너질 거예요." }
  ],
  fillers: ["Well,", "The first thing is", "The other thing is", "So overall,"],
  skeleton: [
    { t: "0~5초", en: "The device I use most is my tablet, and I carry it with me everywhere.", ko: "기기 결론." },
    { t: "5~20초", en: "It's thin and light, with a ten-inch screen and a stylus attached to the side. I use it to take notes and review lecture slides.", ko: "생김새·기본 용도." },
    { t: "20~35초", en: "For example, I record short voice memos right on my notes, and I watch online classes on the big screen. It has replaced almost all of my paper notebooks.", ko: "구체적 사용법 2가지." },
    { t: "35~45초", en: "Honestly, without it, my study routine would fall apart, so I can't imagine a day without it.", ko: "마무리: 없으면 어때." }
  ],
  model: {
    en: "The device I use most is my tablet, and I carry it with me everywhere. It's thin and light, with a ten-inch screen and a stylus attached to the side. I use it to take notes, review lecture slides, and watch online classes. For example, I record short voice memos right on my notes, so I can listen to them on the bus later. I also like using the stylus to write directly on the screen, because it feels like real paper. It has replaced almost all of my paper notebooks. Without it, my study routine would fall apart.",
    ko: "제가 가장 많이 쓰는 기기는 태블릿이고 어디든 들고 다녀요. 얇고 가벼운데 10인치 화면이고 옆에 스타일러스가 붙어 있어요. 필기, 강의 슬라이드 복습, 온라인 강의 시청에 써요. 예를 들어 노트에 짧은 음성 메모를 바로 녹음해서 나중에 버스에서 들어요. 스타일러스로 화면에 직접 쓰는 건 종이 같은 느낌이라 좋아요. 거의 모든 종이 노트를 대체했어요. 이게 없으면 공부 루틴이 무너질 거예요."
  }
},
{
  id: "O21", topic: "tech", slot: "비교·경험형 7~10번",
  qEn: "How has technology changed your daily life? Tell me about the changes in detail.",
  qKo: "기술이 일상을 어떻게 바꿨나요? 변화를 구체적으로 말해 주세요.",
  phrases: [
    { en: "Technology has changed the way I study, plan, and even relax.", ko: "기술은 제가 공부하고 계획하고 쉬는 방식까지 바꿨어요." },
    { en: "I used to carry heavy textbooks, but now everything is on my tablet.", ko: "예전에는 무거운 교재를 들고 다녔는데 이제는 전부 태블릿에 있어요." },
    { en: "A calendar app reminds me of deadlines, so I miss far fewer things.", ko: "캘린더 앱이 마감을 알려 줘서 빠뜨리는 일이 훨씬 줄었어요." },
    { en: "Video calls let me stay in touch with friends who live far away.", ko: "화상 통화 덕분에 멀리 사는 친구들과도 연락할 수 있어요." },
    { en: "On the other hand, I sometimes find it hard to put my phone down.", ko: "반면에 가끔은 핸드폰을 내려놓기 어려울 때도 있어요." }
  ],
  fillers: ["Well,", "On the one hand,", "On the other hand,", "So overall,"],
  skeleton: [
    { t: "0~5초", en: "Technology has changed the way I study, plan, and even relax — mostly for the better.", ko: "결론: 세 영역, 대체로 긍정." },
    { t: "5~20초", en: "I used to carry heavy textbooks, but now everything is on my tablet. A calendar app reminds me of deadlines, so I miss far fewer things.", ko: "좋은 변화 2가지 (과거-현재 대비)." },
    { t: "20~35초", en: "Video calls also let me stay in touch with friends who live far away. On the other hand, I sometimes find it hard to put my phone down at night.", ko: "추가 장점 + 반대 면." },
    { t: "35~45초", en: "So overall, technology saves me time and makes my life easier, as long as I use it wisely.", ko: "균형 잡힌 마무리." }
  ],
  model: {
    en: "Technology has changed the way I study, plan, and even relax — mostly for the better. I used to carry heavy textbooks everywhere, but now everything is on my tablet. A calendar app reminds me of deadlines, so I miss far fewer things than before. Video calls also let me stay in touch with friends who live far away, and streaming services are how I relax at night. On the other hand, I sometimes find it hard to put my phone down, so I've started leaving it in a drawer while I study. Overall, technology saves me time and makes my life easier, as long as I use it wisely.",
    ko: "기술은 공부하고 계획하고 쉬는 방식까지 바꿨어요. 대체로 더 나은 방향으로요. 예전에는 무거운 교재를 들고 다녔는데 이제는 전부 태블릿에 있어요. 캘린더 앱이 마감을 알려 줘서 전보다 빠뜨리는 일이 훨씬 줄었어요. 화상 통화로 멀리 사는 친구들과도 연락할 수 있고, 밤에는 스트리밍으로 쉬어요. 반대로 가끔 핸드폰을 내려놓기 어려워서 공부할 때는 서랍에 넣기 시작했어요. 현명하게 쓰기만 하면 기술은 시간을 아끼고 삶을 편하게 해 줘요."
  }
},
{
  id: "O22", topic: "tech", slot: "묘사형 3~4번",
  qEn: "Tell me about an app or a program you use most often. What do you use it for?",
  qKo: "가장 자주 쓰는 앱이나 프로그램을 말해 주세요. 무엇에 쓰나요?",
  phrases: [
    { en: "The app I open most is a note-taking app, and it's basically my second brain.", ko: "가장 자주 여는 앱은 필기 앱이고, 사실상 제 제2의 뇌예요." },
    { en: "I use it for lecture notes, to-do lists, and random ideas.", ko: "강의 노트, 할 일 목록, 떠오르는 아이디어에 써요." },
    { en: "I love that I can search through everything in seconds.", ko: "모든 걸 몇 초 만에 검색할 수 있는 게 마음에 들어요." },
    { en: "I organize my notes into folders by subject.", ko: "과목별 폴더로 노트를 정리해요." },
    { en: "It syncs across my devices, so I can pick up anywhere.", ko: "기기 간 동기화가 돼서 어디서든 이어서 볼 수 있어요." }
  ],
  fillers: ["Well,", "The reason I use it is", "For example,", "So yeah,"],
  skeleton: [
    { t: "0~5초", en: "The app I open most is a note-taking app — I use it more than any social media app.", ko: "앱 이름/성격 결론." },
    { t: "5~20초", en: "It's clean and simple, and I can write, draw, and attach photos on the same page. I use it for lecture notes, to-do lists, and random ideas.", ko: "기능 + 용도." },
    { t: "20~35초", en: "I organize my notes into folders by subject. For example, I have a folder for each exam, and I love that I can search through everything in seconds.", ko: "사용 방식 구체 예시." },
    { t: "35~45초", en: "It syncs across my devices too, so I can't really study without it anymore.", ko: "마무리: 없으면 안 되는 이유." }
  ],
  model: {
    en: "The app I open most is a note-taking app — I use it more than any social media app. It's clean and simple, and I can write, draw, and attach photos on the same page. I use it for lecture notes, to-do lists, and random ideas. I organize my notes into folders by subject. For example, I have a folder for each exam, and before a test I just open that folder. I love that I can search through everything in seconds. It also syncs across my devices, so I can't really study without it anymore.",
    ko: "가장 자주 여는 앱은 필기 앱이고요, 어떤 SNS보다 더 많이 써요. 깔끔하고 단순하며 한 페이지에 쓰고, 그리고, 사진을 붙일 수 있어요. 강의 노트, 할 일, 떠오르는 아이디어에 써요. 과목별 폴더로 정리해요. 예를 들어 시험마다 폴더가 있어서 시험 전에 그 폴더만 열면 돼요. 모든 걸 몇 초 만에 검색할 수 있는 게 좋아요. 기기 간 동기화도 돼서 이제는 이 앱 없이 공부를 못 해요."
  }
},
{
  id: "O23", topic: "tech", slot: "경험형 7~10번",
  qEn: "Tell me about a time when technology helped you solve a problem.",
  qKo: "기술이 문제를 해결하는 데 도움이 된 경험을 말해 주세요.",
  phrases: [
    { en: "Last semester, I lost an important file right before a deadline.", ko: "지난 학기 마감 직전에 중요한 파일을 잃어버렸어요." },
    { en: "I was about to panic, so I checked the cloud backup on my tablet.", ko: "당황할 뻔했지만 태블릿의 클라우드 백업을 확인했어요." },
    { en: "Luckily, the version history showed every change I'd made.", ko: "다행히 버전 기록에 제가 수정한 모든 내용이 남아 있었어요." },
    { en: "I restored the file in less than five minutes.", ko: "5분도 안 돼서 파일을 복구했어요." },
    { en: "That day, I realized technology isn't just convenient — it can be a lifesaver.", ko: "그날 기술은 편리함을 넘어 생명줄이 될 수 있다는 걸 깨달았어요." }
  ],
  fillers: ["Well,", "To make matters worse,", "Fortunately,", "In the end,"],
  skeleton: [
    { t: "0~5초", en: "Last semester, I lost an important file right before a deadline, and I was about to panic.", ko: "상황·문제." },
    { t: "5~20초", en: "My laptop froze while I was working, and when I restarted it, the file wouldn't open. To make matters worse, the deadline was the next morning.", ko: "악화 + 긴박함." },
    { t: "20~35초", en: "So I checked the cloud backup on my tablet. Luckily, the version history showed every change I'd made, and I restored the file in less than five minutes.", ko: "해결 행동 + 결과." },
    { t: "35~45초", en: "That day, I realized technology isn't just convenient — it can be a lifesaver.", ko: "배운 점." }
  ],
  model: {
    en: "Last semester, I lost an important file right before a deadline, and I was about to panic. My laptop froze while I was working, and when I restarted it, the file wouldn't open. To make matters worse, the deadline was the next morning. So I checked the cloud backup on my tablet. Luckily, the version history showed every change I'd made, and I restored the file in less than five minutes. I submitted the assignment on time, and I got a good grade. That day, I realized technology isn't just convenient — it can be a lifesaver.",
    ko: "지난 학기 마감 직전에 중요한 파일을 잃어버려서 당황할 뻔했어요. 작업 중 노트북이 멈추더니 다시 켜자 파일이 열리지 않았어요. 설상가상으로 마감은 다음 날 아침이었어요. 그래서 태블릿의 클라우드 백업을 확인했어요. 다행히 버전 기록에 제가 수정한 모든 내용이 남아 있어서 5분도 안 돼 파일을 복구했어요. 과제를 제때 제출했고 좋은 성적도 받았어요. 그날 기술은 편리함을 넘어 생명줄이 될 수 있다는 걸 깨달았어요."
  }
},
{
  id: "O24", topic: "surprise", slot: "돌발 14~15번",
  qEn: "Tell me about a time you got lost. How did you find your way back?",
  qKo: "길을 잃었던 경험을 말해 주세요. 어떻게 돌아오는 길을 찾았나요?",
  phrases: [
    { en: "A few years ago, I got lost in a big city while I was traveling alone.", ko: "몇 년 전 혼자 여행하던 중 큰 도시에서 길을 잃은 적이 있어요." },
    { en: "My phone battery died, so I couldn't use a map app.", ko: "핸드폰 배터리가 나가서 지도 앱을 쓸 수 없었어요." },
    { en: "I felt a little nervous, but I calmed down and looked around carefully.", ko: "조금 불안했지만 침착하게 주변을 잘 살펴봤어요." },
    { en: "I asked a shop owner for directions and she even drew me a map.", ko: "가게 주인에게 길을 물었고 그분은 지도까지 그려 주셨어요." },
    { en: "After that, I always carry a portable charger.", ko: "그 후로는 항상 보조배터리를 챙겨요." }
  ],
  fillers: ["Well,", "To make things worse,", "What I did was", "Since then,"],
  skeleton: [
    { t: "0~5초", en: "A few years ago, I got lost in a big city while I was traveling alone.", ko: "언제·어디서·상황." },
    { t: "5~20초", en: "I took the wrong exit from the station, and my phone battery died, so I couldn't use a map app. I felt a little nervous.", ko: "문제·감정." },
    { t: "20~35초", en: "So I calmed down and looked around carefully. Then I asked a shop owner for directions, and she kindly drew me a small map on a piece of paper.", ko: "해결 과정." },
    { t: "35~45초", en: "I found my way back safely. Since then, I always carry a portable charger and check the route before I leave.", ko: "결과·배운 점." }
  ],
  model: {
    en: "A few years ago, I got lost in a big city while I was traveling alone. I took the wrong exit from the station, and my phone battery died, so I couldn't use a map app. I felt a little nervous because it was getting dark. So I calmed down and looked around carefully. Then I asked a shop owner for directions, and she kindly drew me a small map on a piece of paper. I found my way back to my hotel safely. Since then, I always carry a portable charger and check the route before I leave.",
    ko: "몇 년 전 혼자 여행하던 중 큰 도시에서 길을 잃었어요. 역에서 출구를 잘못 나왔고 핸드폰 배터리가 나가서 지도 앱을 못 썼어요. 날이 어두워지고 있어서 조금 불안했어요. 그래서 침착하게 주변을 잘 살폈고, 가게 주인에게 길을 물었어요. 그분은 종이에 작은 지도를 그려 주셨어요. 호텔로 무사히 돌아왔고, 그 후로는 항상 보조배터리를 챙기고 나가기 전에 경로를 확인해요."
  }
},
{
  id: "O25", topic: "surprise", slot: "돌발 14~15번",
  qEn: "What do you usually do on a rainy day? Tell me about it in detail.",
  qKo: "비 오는 날에는 보통 무엇을 하나요? 자세히 말해 주세요.",
  phrases: [
    { en: "On rainy days, I like to slow down and stay indoors if I can.", ko: "비 오는 날에는 할 수 있으면 실내에 머물며 속도를 늦추는 걸 좋아해요." },
    { en: "I open the window a little and make a cup of hot tea.", ko: "창문을 살짝 열고 따뜻한 차를 한 잔 만들어요." },
    { en: "The sound of rain actually helps me focus, so I often study by the window.", ko: "빗소리가 오히려 집중에 도움이 돼서 창가에서 자주 공부해요." },
    { en: "If I have to go out, I wear shoes that won't get ruined and take a small umbrella.", ko: "외출해야 하면 망가지지 않는 신발을 신고 작은 우산을 챙겨요." },
    { en: "In the evening, I love watching a movie with the lights off.", ko: "저녁에는 불을 끄고 영화 보는 걸 좋아해요." }
  ],
  fillers: ["Well,", "Usually,", "If I have to go out,", "So yeah,"],
  skeleton: [
    { t: "0~5초", en: "On rainy days, I like to slow down and stay indoors if I can.", ko: "결론: 집에서 여유롭게." },
    { t: "5~20초", en: "I open the window a little and make hot tea. The sound of rain actually helps me focus, so I often study by the window.", ko: "집에서 하는 일." },
    { t: "20~35초", en: "If I have to go out, I wear shoes that won't get ruined and take a small umbrella. I also leave home fifteen minutes earlier because the traffic is terrible.", ko: "외출할 때 대처." },
    { t: "35~45초", en: "In the evening, I love watching a movie with the lights off. So rainy days feel like a small rest for me.", ko: "저녁 + 마무리." }
  ],
  model: {
    en: "On rainy days, I like to slow down and stay indoors if I can. I open the window a little and make a cup of hot tea. The sound of rain actually helps me focus, so I often study by the window. If I have to go out, I wear shoes that won't get ruined and take a small umbrella. I also leave home fifteen minutes earlier, because the traffic is terrible on rainy days. In the evening, I love watching a movie with the lights off. So rainy days feel like a small rest for me.",
    ko: "비 오는 날에는 할 수 있으면 실내에 머물며 속도를 늦추는 걸 좋아해요. 창문을 살짝 열고 따뜻한 차를 한 잔 만들어요. 빗소리가 오히려 집중에 도움이 돼서 창가에서 자주 공부해요. 외출해야 하면 망가지지 않는 신발을 신고 작은 우산을 챙겨요. 비 오는 날에는 길이 막혀서 집에서 15분 일찍 나서기도 해요. 저녁에는 불을 끄고 영화 보는 걸 좋아해요. 비 오는 날은 저에게 작은 휴식 같아요."
  }
},
{
  id: "O26", topic: "surprise", slot: "돌발 14~15번",
  qEn: "Tell me about a time you were late for something important. What happened?",
  qKo: "중요한 일에 늦었던 경험을 말해 주세요. 무슨 일이 있었나요?",
  phrases: [
    { en: "I once arrived thirty minutes late to an important interview.", ko: "중요한 면접에 30분 늦게 도착한 적이 있어요." },
    { en: "There was a sudden traffic jam because of heavy snow.", ko: "폭설 때문에 갑자기 교통이 막혔어요." },
    { en: "I called ahead right away and explained the situation honestly.", ko: "바로 미리 전화해서 상황을 솔직하게 설명했어요." },
    { en: "Fortunately, they were understanding and gave me another chance.", ko: "다행히 이해해 주시고 다시 기회를 주셨어요." },
    { en: "Now I always leave at least thirty minutes earlier than I need to.", ko: "이제는 필요한 시간보다 최소 30분 일찍 출발해요." }
  ],
  fillers: ["Well,", "The problem was", "Luckily,", "After that day,"],
  skeleton: [
    { t: "0~5초", en: "I once arrived thirty minutes late to an important interview, and I still remember how embarrassed I was.", ko: "언제·무슨 일·결과." },
    { t: "5~20초", en: "There was a sudden traffic jam because of heavy snow, and the bus didn't move for twenty minutes. I felt terrible.", ko: "원인·감정." },
    { t: "20~35초", en: "I called ahead right away and explained the situation honestly. Fortunately, they were understanding and gave me another chance.", ko: "대처 + 결과." },
    { t: "35~45초", en: "I got the position in the end. Now I always leave at least thirty minutes earlier than I need to.", ko: "마무리: 바뀐 습관." }
  ],
  model: {
    en: "I once arrived thirty minutes late to an important interview, and I still remember how embarrassed I was. There was a sudden traffic jam because of heavy snow, and the bus didn't move for twenty minutes. I felt terrible because I had prepared so hard for it. I called ahead right away and explained the situation honestly. Fortunately, they were understanding and gave me another chance. I apologized again when I arrived, and I got the position in the end. Now I always leave at least thirty minutes earlier than I need to.",
    ko: "중요한 면접에 30분 늦게 도착한 적이 있는데 아직도 얼마나 창피했는지 기억나요. 폭설로 갑자기 길이 막혀서 버스가 20분 동안 움직이지 못했어요. 그렇게 준비를 많이 했는데 정말 속상했어요. 바로 미리 전화해서 상황을 솔직하게 설명했어요. 다행히 이해해 주시고 다시 기회를 주셨어요. 도착해서 다시 사과했고 결국 그 자리를 얻었어요. 이제는 필요한 시간보다 최소 30분 일찍 출발해요."
  }
},
{
  id: "O27", topic: "surprise", slot: "돌발 14~15번",
  qEn: "Tell me about a time you helped someone. Who did you help, and how?",
  qKo: "누군가를 도와줬던 경험을 말해 주세요. 누구를, 어떻게 도왔나요?",
  phrases: [
    { en: "Last month, I helped an elderly woman who was struggling with a heavy bag at the station.", ko: "지난달 역에서 무거운 가방 때문에 힘들어하시던 어르신을 도왔어요." },
    { en: "She was trying to go down the stairs, but the elevator was out of order.", ko: "계단으로 내려가려 하셨는데 엘리베이터가 고장 나 있었어요." },
    { en: "I offered to carry the bag and walked her to the platform.", ko: "가방을 들어 드리겠다고 하고 승강장까지 모셔다 드렸어요." },
    { en: "She thanked me and told me I reminded her of her grandson.", ko: "감사하다고 하시며 손자 생각이 난다고 하셨어요." },
    { en: "It was a small thing, but it made my whole day.", ko: "작은 일이었지만 하루 종일 기분이 좋았어요." }
  ],
  fillers: ["Well,", "It turned out that", "So I", "In the end,"],
  skeleton: [
    { t: "0~5초", en: "Last month, I helped an elderly woman who was struggling with a heavy bag at the subway station.", ko: "누구를·어디서·무슨 상황." },
    { t: "5~20초", en: "She was trying to go down the stairs, but the elevator was out of order. She looked tired and a bit worried.", ko: "상황 설명." },
    { t: "20~35초", en: "I offered to carry the bag and walked her to the platform. We chatted a little on the way, and she told me I reminded her of her grandson.", ko: "내가 한 행동 + 대화." },
    { t: "35~45초", en: "It was a small thing, but seeing her smile made my whole day.", ko: "마무리: 느낀 점." }
  ],
  model: {
    en: "Last month, I helped an elderly woman who was struggling with a heavy bag at the subway station. She was trying to go down the stairs, but the elevator was out of order. She looked tired and a bit worried. I offered to carry the bag and walked her to the platform. We chatted a little on the way, and she told me I reminded her of her grandson. She thanked me several times. It was a small thing for me, but seeing her smile made my whole day.",
    ko: "지난달 지하철역에서 무거운 가방 때문에 힘들어하시던 어르신을 도왔어요. 계단으로 내려가려 하셨는데 엘리베이터가 고장 나 있었어요. 지쳐 보이고 조금 걱정스러워 보이셨어요. 가방을 들어 드리겠다고 하고 승강장까지 모셔다 드렸어요. 가는 길에 잠깐 이야기를 나눴는데 손자 생각이 난다고 하셨어요. 몇 번이나 감사하다고 하셨어요. 저에게는 작은 일이었지만 그 미소를 보고 하루 종일 기분이 좋았어요."
  }
},
{
  id: "O28", topic: "surprise", slot: "돌발 14~15번",
  qEn: "Tell me about a time you had to wait for a long time. What did you do while you were waiting?",
  qKo: "오래 기다려야 했던 경험을 말해 주세요. 기다리는 동안 무엇을 했나요?",
  phrases: [
    { en: "I once had to wait over two hours at a hospital for a checkup.", ko: "병원 검진을 받으러 가서 두 시간 넘게 기다린 적이 있어요." },
    { en: "The waiting room was full, and there was nowhere to sit.", ko: "대기실이 꽉 차서 앉을 자리도 없었어요." },
    { en: "At first, I kept checking the clock, which only made me more impatient.", ko: "처음에는 계속 시계를 봤는데 그게 오히려 더 조급하게 만들었어요." },
    { en: "So I decided to use the time — I listened to a podcast and reviewed notes on my phone.", ko: "그래서 그 시간을 쓰기로 하고 팟캐스트를 듣고 핸드폰으로 노트를 복습했어요." },
    { en: "After a while, the time went by much faster.", ko: "조금 지나니 시간이 훨씬 빨리 갔어요." }
  ],
  fillers: ["Well,", "At first,", "So I decided to", "Looking back,"],
  skeleton: [
    { t: "0~5초", en: "I once had to wait over two hours at a hospital for a checkup, and it was really frustrating.", ko: "어디서·얼마나·감정." },
    { t: "5~20초", en: "The waiting room was full, and there was nowhere to sit. At first, I kept checking the clock, which only made me more impatient.", ko: "상황·초기 반응." },
    { t: "20~35초", en: "So I decided to use the time. I listened to a podcast, and I reviewed notes on my phone. I also talked with the person next to me for a few minutes.", ko: "기다리며 한 일 2가지." },
    { t: "35~45초", en: "After a while, the time went by much faster. Since then, I always bring something to do when I have to wait.", ko: "결과·교훈." }
  ],
  model: {
    en: "I once had to wait over two hours at a hospital for a checkup, and it was really frustrating. The waiting room was full, and there was nowhere to sit. At first, I kept checking the clock, which only made me more impatient. So I decided to use the time instead of wasting it. I listened to a podcast, and I reviewed notes on my phone. I also talked with the person next to me for a few minutes. After a while, the time went by much faster. Since then, I always bring something to do when I have to wait.",
    ko: "병원 검진을 받으러 가서 두 시간 넘게 기다린 적이 있는데 정말 답답했어요. 대기실이 꽉 차서 앉을 자리도 없었어요. 처음에는 계속 시계를 봤는데 그게 오히려 더 조급하게 만들었어요. 그래서 그냥 버리지 않고 시간을 쓰기로 했어요. 팟캐스트도 듣고 핸드폰으로 노트도 복습했어요. 옆 사람과 몇 분 이야기도 나눴어요. 조금 지나니 시간이 훨씬 빨리 갔어요. 그 후로는 기다려야 할 때 뭔가 할 거리를 꼭 챙겨요."
  }
},
{
  id: "O29", topic: "roleplay", slot: "롤플레이 11~12번 · 질문 3개",
  qEn: "You want to try a new restaurant with your friend this weekend. Call your friend and ask three questions about the restaurant.",
  qKo: "이번 주말에 친구와 새 식당에 가고 싶어요. 친구에게 전화해서 식당에 대해 세 가지 질문을 하세요.",
  phrases: [
    { en: "Hey, it's me. Are you free this Saturday for dinner?", ko: "나야, 이번 주 토요일 저녁에 시간 돼?" },
    { en: "I heard about this new place downtown — have you ever been there?", ko: "시내에 새로 생긴 곳을 들었는데 거기 가 본 적 있어?" },
    { en: "What kind of food do they serve, and is it expensive?", ko: "거긴 어떤 음식을 팔고, 가격은 비싼 편이야?" },
    { en: "Do we need to make a reservation on weekends?", ko: "주말에 예약을 해야 해?" },
    { en: "If it's crowded, is there another place you'd recommend?", ko: "붐비면 네가 추천할 만한 다른 곳 있어?" }
  ],
  fillers: ["Hey, it's me.", "So,", "One more thing —", "Let me know!"],
  skeleton: [
    { t: "0~5초", en: "Hey, it's me. I was wondering if you're free this Saturday for dinner.", ko: "인사 + 용건(주말 저녁)." },
    { t: "5~20초", en: "I heard about this new restaurant downtown and I'd like to try it with you. Have you ever been there?", ko: "질문 1: 가 본 적 있는지." },
    { t: "20~35초", en: "Also, what kind of food do they serve, and is it expensive? And do we need to make a reservation on weekends?", ko: "질문 2: 메뉴·가격 / 질문 3: 예약." },
    { t: "35~45초", en: "Text me when you know, and if it's too crowded, we can go somewhere else. Talk to you soon!", ko: "마무리: 답 부탁 + 대안." }
  ],
  model: {
    en: "Hey, it's me. I was wondering if you're free this Saturday for dinner. I heard about this new restaurant downtown and I'd like to try it with you. Have you ever been there? Also, what kind of food do they serve, and is it expensive? And do we need to make a reservation on weekends? I'm asking because I saw a long line last time. Text me when you know, and if it's too crowded, we can go somewhere else. Talk to you soon!",
    ko: "나야, 이번 주 토요일 저녁에 시간 돼? 시내에 새 식당이 생겼다고 해서 너랑 같이 가 보고 싶어. 거기 가 본 적 있어? 또 어떤 음식을 팔고 가격은 비싼 편이야? 주말에는 예약을 해야 해? 지난번에 줄이 긴 걸 봤거든. 알게 되면 문자해 줘, 너무 붐비면 다른 데로 가도 돼. 이따 연락해!"
  }
},
{
  id: "O30", topic: "roleplay", slot: "롤플레이 11~12번 · 질문 3개",
  qEn: "You are thinking about joining a gym near your home. Call the gym and ask three questions about membership.",
  qKo: "집 근처 헬스장 등록을 생각하고 있어요. 헬스장에 전화해서 회원권에 대해 세 가지 질문을 하세요.",
  phrases: [
    { en: "Hi, I'm calling to ask about your gym membership.", ko: "안녕하세요, 헬스장 회원권에 대해 문의하려고 전화드렸어요." },
    { en: "Could you tell me how much the monthly membership is?", ko: "월 회원권 가격이 얼마인지 알려 주시겠어요?" },
    { en: "What are your opening hours on weekdays and weekends?", ko: "평일과 주말 운영 시간은 어떻게 되나요?" },
    { en: "Do you have any discounts for students or long-term plans?", ko: "학생 할인이나 장기 등록 할인이 있나요?" },
    { en: "Is there a free trial session or a tour I can book?", ko: "무료 체험 수업이나 시설 투어를 예약할 수 있나요?" }
  ],
  fillers: ["Hi, this is a quick call about", "I was wondering", "One more question —", "Thank you!"],
  skeleton: [
    { t: "0~5초", en: "Hi, I'm calling to ask about your gym membership. I live nearby and I'm thinking about joining.", ko: "인사 + 용건." },
    { t: "5~20초", en: "First, could you tell me how much the monthly membership is? And are there any registration fees or student discounts?", ko: "질문 1·2: 가격·할인." },
    { t: "20~35초", en: "Also, what are your opening hours on weekdays and weekends?", ko: "질문 3: 운영 시간." },
    { t: "35~45초", en: "That sounds great. Can I book a free tour this week? Thank you for your help!", ko: "추가 요청 + 마무리." }
  ],
  model: {
    en: "Hi, I'm calling to ask about your gym membership. I live nearby and I'm thinking about joining. First, could you tell me how much the monthly membership is? And are there any registration fees or student discounts? Also, what are your opening hours on weekdays and weekends? I usually work out around eight in the evening, so I want to make sure you're open then. One more thing — is there a free trial session or a tour I can book? That sounds great. Thank you for your help!",
    ko: "안녕하세요, 헬스장 회원권에 대해 문의하려고 전화드렸어요. 근처에 살아서 등록을 생각하고 있어요. 먼저 월 회원권이 얼마인지 알려 주시겠어요? 가입비나 학생 할인이 있나요? 그리고 평일과 주말 운영 시간은 어떻게 되나요? 보통 저녁 8시쯤 운동해서 그때 여는지 확인하고 싶어요. 하나 더, 무료 체험 수업이나 시설 투어를 예약할 수 있나요? 좋네요. 도와주셔서 감사합니다!"
  }
},
{
  id: "O31", topic: "roleplay", slot: "롤플레이 11~12번 · 질문 3개",
  qEn: "You want to hold a small group meeting at a cafe. Call the cafe and ask three questions about using the space.",
  qKo: "카페에서 작은 모임을 하려고 해요. 카페에 전화해서 공간 이용에 대해 세 가지 질문을 하세요.",
  phrases: [
    { en: "Hello, I'm calling to ask about using your cafe for a small group meeting.", ko: "안녕하세요, 작은 모임을 위해 카페 공간 이용에 대해 문의드려요." },
    { en: "Can we reserve a table for about six people on Saturday afternoon?", ko: "토요일 오후에 6명 정도 앉을 테이블을 예약할 수 있나요?" },
    { en: "Is there a time limit, and is there a minimum order?", ko: "이용 시간 제한이 있나요? 최소 주문 금액도 있나요?" },
    { en: "Do you have a quiet room or a separate space for meetings?", ko: "조용한 방이나 모임용 별도 공간이 있나요?" },
    { en: "Is there free Wi-Fi and plenty of outlets?", ko: "무료 와이파이와 콘센트가 충분한가요?" }
  ],
  fillers: ["Hello,", "I'd like to know", "One more question —", "Thanks a lot!"],
  skeleton: [
    { t: "0~5초", en: "Hello, I'm calling to ask about using your cafe for a small group meeting.", ko: "인사 + 용건." },
    { t: "5~20초", en: "Can we reserve a table for about six people on Saturday afternoon?", ko: "질문 1: 예약 가능 여부." },
    { t: "20~35초", en: "Also, is there a time limit, and is there a minimum order? And do you have a quiet room or a separate space for meetings?", ko: "질문 2·3: 시간 제한·최소 주문 / 별도 공간." },
    { t: "35~45초", en: "That's really helpful. If reservation isn't possible, what time would be best to come? Thanks a lot!", ko: "대안 질문 + 마무리." }
  ],
  model: {
    en: "Hello, I'm calling to ask about using your cafe for a small group meeting. Can we reserve a table for about six people on Saturday afternoon? Also, is there a time limit, and is there a minimum order? And do you have a quiet room or a separate space for meetings? I'd also like to know if there's free Wi-Fi and enough outlets, since we'll be using laptops. That's really helpful. If reservation isn't possible, what time would be best to come? Thanks a lot!",
    ko: "안녕하세요, 작은 모임을 위해 카페 공간 이용에 대해 문의드려요. 토요일 오후에 6명 정도 앉을 테이블을 예약할 수 있나요? 시간 제한이 있는지, 최소 주문 금액도 있는지 궁금해요. 조용한 방이나 모임용 별도 공간이 있나요? 노트북을 쓸 예정이라 무료 와이파이와 콘센트도 충분한지 알고 싶어요. 정말 도움이 됐어요. 예약이 안 되면 몇 시쯤 오는 게 좋을까요? 감사합니다!"
  }
},
{
  id: "O32", topic: "roleplay", slot: "롤플레이 13번 · 문제 설명·해결 요청",
  qEn: "You bought a laptop online, but it arrived with a cracked screen. Call the store and explain the problem and what you want them to do.",
  qKo: "온라인으로 노트북을 샀는데 화면이 깨진 채로 도착했어요. 매장에 전화해서 문제를 설명하고 어떻게 해 주길 원하는지 말하세요.",
  phrases: [
    { en: "I'm calling about a laptop I ordered from your website last week.", ko: "지난주에 홈페이지에서 주문한 노트북 때문에 전화드렸어요." },
    { en: "It arrived this morning, but the screen was cracked when I opened the box.", ko: "오늘 아침에 도착했는데 상자를 열어 보니 화면이 깨져 있었어요." },
    { en: "I have photos of the box and the damage, and the packaging was fine from the outside.", ko: "상자와 파손 상태 사진이 있고, 겉포장은 멀쩡했어요." },
    { en: "I'd like to get a replacement or a full refund as soon as possible.", ko: "가능한 한 빨리 교환이나 전액 환불을 받고 싶어요." },
    { en: "Could you tell me how to send it back and when I can expect the new one?", ko: "어떻게 반품하면 되는지, 새 제품은 언제쯤 받을 수 있는지 알려 주시겠어요?" }
  ],
  fillers: ["Hi,", "The thing is,", "What I'd like is", "I'd appreciate it if"],
  skeleton: [
    { t: "0~5초", en: "Hi, I'm calling about a laptop I ordered from your website last week.", ko: "인사 + 주문 건." },
    { t: "5~20초", en: "It arrived this morning, but the screen was cracked when I opened the box. I have photos of the box and the damage.", ko: "문제 상황 + 증거." },
    { t: "20~35초", en: "I'd like to get a replacement or a full refund as soon as possible.", ko: "요청 사항 명확히." },
    { t: "35~45초", en: "Could you tell me how to send it back and when I can expect the new one? I'd really appreciate your help.", ko: "절차·일정 질문 + 마무리." }
  ],
  model: {
    en: "Hi, I'm calling about a laptop I ordered from your website last week. It arrived this morning, but the screen was cracked when I opened the box. The packaging looked fine from the outside, so I think it was damaged during shipping. I have photos of the box and the screen, so I can send them to you. I'd like to get a replacement or a full refund as soon as possible. Could you tell me how to send it back and when I can expect the new one? I'd really appreciate your help.",
    ko: "안녕하세요, 지난주에 홈페이지에서 주문한 노트북 때문에 전화드렸어요. 오늘 아침에 도착했는데 상자를 열어 보니 화면이 깨져 있었어요. 겉포장은 멀쩡해 보여서 배송 중에 파손된 것 같아요. 상자와 화면 사진이 있어서 보내 드릴 수 있어요. 가능한 한 빨리 교환이나 전액 환불을 받고 싶어요. 어떻게 반품하면 되는지, 새 제품은 언제쯤 받을 수 있는지 알려 주시겠어요? 도와주시면 정말 감사하겠습니다."
  }
},
{
  id: "O33", topic: "roleplay", slot: "롤플레이 14번 · 길 안내 보이스메일",
  qEn: "Your friend is coming to your home for the first time. Leave a voicemail explaining how to get there from the nearest subway station.",
  qKo: "친구가 처음으로 집에 놀러 와요. 보이스메일을 남겨 가장 가까운 지하철역에서 집까지 오는 길을 설명하세요.",
  phrases: [
    { en: "Hey, it's me. Here are the directions to my place.", ko: "나야, 우리 집 오는 길 알려 줄게." },
    { en: "Get off at the subway station and come out of Exit 2.", ko: "지하철역에서 내려서 2번 출구로 나와." },
    { en: "Walk straight for about five minutes until you see a convenience store on your left.", ko: "왼쪽에 편의점이 보일 때까지 5분 정도 직진해." },
    { en: "Then turn right at the corner and look for a white building with a blue door.", ko: "그다음 모퉁이에서 오른쪽으로 돌아서 파란 문이 있는 흰 건물을 찾아." },
    { en: "It takes about ten minutes on foot, and call me if you get lost.", ko: "걸어서 10분 정도 걸리고, 길을 잃으면 전화해." }
  ],
  fillers: ["Hey, it's me.", "So,", "After that,", "See you soon!"],
  skeleton: [
    { t: "0~5초", en: "Hey, it's me. I'm leaving you quick directions to my place, so grab a pen if you need to.", ko: "인사 + 용건." },
    { t: "5~20초", en: "Get off at the subway station and come out of Exit 2. Walk straight for about five minutes until you see a convenience store on your left.", ko: "출구 → 직진 → 랜드마크." },
    { t: "20~35초", en: "Then turn right at the corner and look for a white building with a blue door. My room is on the third floor, 302.", ko: "회전 → 건물 묘사 → 세부." },
    { t: "35~45초", en: "It takes about ten minutes on foot. Call me if you can't find it, and I'll come out to meet you. See you soon!", ko: "시간 + 도움 제안 + 마무리." }
  ],
  model: {
    en: "Hey, it's me. I'm leaving you quick directions to my place. Get off at the subway station and come out of Exit 2. Walk straight for about five minutes until you see a convenience store on your left. Then turn right at the corner and look for a white building with a blue door. It's the building right next to a small cafe. It takes about ten minutes on foot. Call me if you can't find it, and I'll come out to meet you. See you soon!",
    ko: "나야, 우리 집 오는 길 간단히 남겨 둘게. 지하철역에서 내려서 2번 출구로 나와. 왼쪽에 편의점이 보일 때까지 5분 정도 직진해. 그다음 모퉁이에서 오른쪽으로 돌아서 파란 문이 있는 흰 건물을 찾아. 작은 카페 바로 옆 건물이야. 걸어서 10분 정도 걸려. 못 찾으면 전화해, 나가서 마중할게. 곧 봐!"
  }
},
{
  id: "O34", topic: "roleplay", slot: "롤플레이 14번 · 일정 변경 전화",
  qEn: "You have a group meeting tomorrow, but you can't make it. Call your teammate and explain the situation and suggest another time.",
  qKo: "내일 모임이 있는데 못 가게 됐어요. 팀원에게 전화해서 상황을 설명하고 다른 시간을 제안하세요.",
  phrases: [
    { en: "Hey, do you have a minute? It's about tomorrow's group meeting.", ko: "잠깐 시간 돼? 내일 모임 얘기 때문에 전화했어." },
    { en: "Something urgent came up, so I don't think I can make it tomorrow.", ko: "급한 일이 생겨서 내일은 못 갈 것 같아." },
    { en: "I'm really sorry for the short notice — I know it's inconvenient.", ko: "갑작스러워서 정말 미안해, 불편할 거 아는데." },
    { en: "Would it be okay if we moved it to Friday evening instead?", ko: "대신 금요일 저녁으로 옮기면 괜찮을까?" },
    { en: "I can also join online if you open a video call.", ko: "화상 통화를 열어 주면 온라인으로 참여할 수도 있어." }
  ],
  fillers: ["Hey,", "The thing is,", "So I was wondering", "Thanks for understanding."],
  skeleton: [
    { t: "0~5초", en: "Hey, do you have a minute? It's about tomorrow's group meeting.", ko: "인사 + 용건." },
    { t: "5~20초", en: "Something urgent came up, so I don't think I can make it tomorrow. I'm really sorry for the short notice.", ko: "상황 + 사과." },
    { t: "20~35초", en: "Would it be okay if we moved it to Friday evening instead? I'm free anytime after six.", ko: "대안 제안 + 가능 시간." },
    { t: "35~45초", en: "I can also join online if you open a video call. Let me know what works for you — thanks for understanding.", ko: "보조 대안 + 상대 의견 묻기." }
  ],
  model: {
    en: "Hey, do you have a minute? It's about tomorrow's group meeting. Something urgent came up, so I don't think I can make it tomorrow. I'm really sorry for the short notice — I know it's inconvenient. Would it be okay if we moved it to Friday evening instead? I'm free anytime after six. I can also join online if you open a video call, so we don't have to change everyone's schedule. Let me know what works for you. Thanks for understanding.",
    ko: "잠깐 시간 돼? 내일 모임 얘기로 전화했어. 급한 일이 생겨서 내일은 못 갈 것 같아. 갑작스러워서 정말 미안해, 불편할 거 아는데. 대신 금요일 저녁으로 옮기면 괜찮을까? 나는 6시 이후면 언제든 돼. 네가 화상 통화를 열어 주면 온라인으로 참여할 수도 있어서 다들 일정을 바꾸지 않아도 돼. 너 편한 걸로 알려 줘. 이해해 줘서 고마워."
  }
},
{
  id: "O35", topic: "roleplay", slot: "롤플레이 14번 · 대안 제안 전화",
  qEn: "It is going to rain heavily on Saturday, and you and your friend planned a picnic. Call your friend and suggest two alternative plans.",
  qKo: "토요일에 비가 많이 온대요. 친구와 피크닉을 가기로 했어요. 친구에게 전화해서 두 가지 대안을 제안하세요.",
  phrases: [
    { en: "Hey, have you seen the weather forecast for Saturday? It's going to rain heavily.", ko: "토요일 날씨 예보 봤어? 비가 많이 온대." },
    { en: "I don't think a picnic is a good idea in that weather, so I have two alternatives.", ko: "그 날씨에 피크닉은 별로 같아서 두 가지 대안이 있어." },
    { en: "First, we could go to an indoor market and try different foods.", ko: "첫째로, 실내 시장에 가서 이것저것 먹어 볼 수 있어." },
    { en: "Or we could move the picnic to next Saturday, when it's supposed to be sunny.", ko: "아니면 맑다고 하는 다음 주 토요일로 미룰 수도 있어." },
    { en: "Which one do you prefer? Either way, I'm fine.", ko: "어느 쪽이 더 좋아? 어느 쪽이든 난 괜찮아." }
  ],
  fillers: ["Hey,", "The problem is", "Here's my idea —", "What do you think?"],
  skeleton: [
    { t: "0~5초", en: "Hey, have you seen the weather forecast for Saturday? It's going to rain heavily.", ko: "인사 + 문제 제기." },
    { t: "5~20초", en: "I don't think a picnic is a good idea in that weather, so I have two alternatives.", ko: "전환 문장." },
    { t: "20~35초", en: "First, we could go to an indoor market and try different foods. Or we could move the picnic to next Saturday, when it's supposed to be sunny.", ko: "대안 1 / 대안 2." },
    { t: "35~45초", en: "Which one do you prefer? Either way, I'm fine — just let me know by tonight.", ko: "선택 요청 + 마무리." }
  ],
  model: {
    en: "Hey, have you seen the weather forecast for Saturday? It's going to rain heavily, and I don't think a picnic is a good idea in that weather. So I have two alternatives. First, we could go to an indoor market and try different foods instead. Or we could move the picnic to next Saturday, when it's supposed to be sunny. Which one do you prefer? Either way, I'm fine. Just let me know by tonight, and I'll take care of the details. Talk to you soon!",
    ko: "토요일 날씨 예보 봤어? 비가 많이 온대. 그 날씨에 피크닉은 별로 같아서 두 가지 대안이 있어. 첫째로, 대신 실내 시장에 가서 이것저것 먹어 볼 수 있어. 아니면 맑다고 하는 다음 주 토요일로 미룰 수도 있지. 어느 쪽이 더 좋아? 어느 쪽이든 난 괜찮아. 오늘 밤까지 알려 주면 세부 사항은 내가 준비할게. 이따 연락해!"
  }
},
{
  id: "O36", topic: "roleplay", slot: "롤플레이 13번 · 분실 문의·해결 요청",
  qEn: "You left your bag on the bus this morning. Call the bus company's lost and found office and ask three questions and explain what you want them to do.",
  qKo: "오늘 아침 버스에 가방을 두고 내렸어요. 버스 회사 유실물 센터에 전화해서 세 가지 질문을 하고 어떻게 해 주길 원하는지 말하세요.",
  phrases: [
    { en: "Hi, I'm calling because I left my bag on the bus this morning.", ko: "안녕하세요, 오늘 아침 버스에 가방을 두고 내려서 전화드렸어요." },
    { en: "It's a black backpack with a laptop inside, and the bus was the 140 line around eight a.m.", ko: "노트북이 든 검은색 백팩이고, 8시쯤 140번 버스였어요." },
    { en: "Has anyone turned in a bag like that today?", ko: "오늘 그런 가방이 신고 들어온 게 있나요?" },
    { en: "If it's there, could you hold it for me until I come this evening?", ko: "거기 있다면 오늘 저녁에 갈 때까지 맡아 주실 수 있나요?" },
    { en: "Could you also tell me where your office is and what I need to bring to claim it?", ko: "사무실 위치와 찾을 때 무엇을 가져가야 하는지도 알려 주시겠어요?" }
  ],
  fillers: ["Hi,", "The thing is,", "Also,", "I'd really appreciate it."],
  skeleton: [
    { t: "0~5초", en: "Hi, I'm calling because I left my bag on the bus this morning.", ko: "인사 + 용건." },
    { t: "5~20초", en: "It's a black backpack with a laptop inside, and the bus was the 140 line around eight a.m. Has anyone turned in a bag like that today?", ko: "분실물 묘사 + 질문 1." },
    { t: "20~35초", en: "If it's there, could you hold it for me until I come this evening? Also, could you tell me where your office is?", ko: "질문 2·3: 보관 요청 / 위치." },
    { t: "35~45초", en: "And what do I need to bring to claim it? Thank you so much for your help.", ko: "질문 + 마무리." }
  ],
  model: {
    en: "Hi, I'm calling because I left my bag on the bus this morning. It's a black backpack with a laptop inside, and the bus was the 140 line around eight a.m. Has anyone turned in a bag like that today? If it's there, could you hold it for me until I come this evening? Also, could you tell me where your office is and what I need to bring to claim it? I have my ID with me. Thank you so much for your help.",
    ko: "안녕하세요, 오늘 아침 버스에 가방을 두고 내려서 전화드렸어요. 노트북이 든 검은색 백팩이고, 8시쯤 140번 버스였어요. 오늘 그런 가방이 신고 들어온 게 있나요? 거기 있다면 오늘 저녁에 갈 때까지 맡아 주실 수 있나요? 또 사무실 위치와 찾을 때 무엇을 가져가야 하는지도 알려 주시겠어요? 신분증은 갖고 있어요. 도와주셔서 정말 감사합니다."
  }
}
]);
