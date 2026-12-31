---
title: 식각
subtitle: 노광이 그려 놓은 무늬대로 필요 없는 부분을 깎아 내는 단계입니다.
lang: ko
showToc: true
draft: true
---

## 무슨 일을 하나

[직접 쓰기: 노광은 그리기, 식각은 파내기입니다. 둘을 나누어 하는 이유를 관호의 말로 세 문장]

- 받는 것: 감광막에 회로 무늬가 난 웨이퍼
- 넘기는 것: 그 무늬가 아래층까지 파인 웨이퍼. 다음은 [이온주입](/notes/semiconductor/process/implant)이나 다음 층의 [증착](/notes/semiconductor/process/deposition)입니다.

## 어떻게 깎나

```drawing
etch
```

**습식 식각**은 웨이퍼를 약품에 담급니다. 빠르고, 없앨 물질만 골라 없애는 능력이 좋습니다. 대신 액체가 사방으로 퍼져 감광막 아래까지 파고들기 때문에 정밀하지 않습니다.<sup>1</sup>

**건식 식각**은 기체를 플라스마로 만들어 씁니다. 회로 폭이 3~5µm이던 1970년대 중반부터 습식을 대신하기 시작했습니다.<sup>2</sup> 지금 주로 쓰는 방식은 반응성 이온 식각(RIE)이고, 순서는 이렇습니다.<sup>2</sup>

1. 방을 진공으로 만들고, 깎을 물질에 맞는 기체를 넣습니다.
2. 기체를 플라스마로 만들면 양이온과 활성 입자(라디칼)가 생깁니다.
3. 양이온이 전기장을 따라 똑바로 내려와 바닥의 결합을 약하게 만듭니다.
4. 약해진 바닥에 라디칼이 달라붙어 기체로 바뀌고, 진공 펌프가 빨아냅니다.

라디칼은 사방으로 움직이지만 옆벽은 결합이 멀쩡해서 덜 깎입니다. 그래서 아래로만 파입니다. 둘을 함께 쓰면 하나만 쓸 때보다 깎는 속도가 10배쯤 빨라집니다.<sup>2</sup>

[직접 쓰기: 이온과 라디칼의 역할 나눔을 관호만의 비유로 한 문단]

## 무엇으로 잘했는지 보나

<div class="table"><table><thead><tr><th>기준</th><th>뜻</th></tr></thead><tbody><tr><td>선택비</td><td>없앨 물질만 깎고 남길 물질은 얼마나 덜 깎는지</td></tr><tr><td>방향성</td><td>아래로만 깎는지, 옆으로도 깎는지</td></tr><tr><td>식각 속도</td><td>정해진 시간에 얼마나 깊이 깎는지</td></tr><tr><td>균일도</td><td>웨이퍼의 어느 자리나 고르게 깎이는지</td></tr></tbody></table></div>

네 기준은 서로 부딪칩니다. 기체 압력을 낮추면 방향성은 좋아지지만, 반응할 기체가 줄어 속도가 느려집니다.<sup>1</sup>

## 무엇으로 깎나

<div class="table"><table><thead><tr><th>깎을 물질</th><th>주로 쓰는 기체</th><th>이유</th></tr></thead><tbody><tr><td>실리콘</td><td>염소나 불소 계열</td><td>실리콘과 만나 잘 날아가는 기체가 된다</td></tr><tr><td>산화막</td><td>탄소와 불소가 함께 든 기체</td><td>산소와 단단히 묶여 있어 더 강한 반응이 필요하다</td></tr><tr><td>구리</td><td>깎지 않음</td><td>생긴 물질이 1,000℃가 넘어야 날아간다</td></tr></tbody></table></div>

그래서 구리 배선은 순서를 뒤집습니다. 절연막에 홈을 먼저 파고, 구리를 채운 다음, 넘친 부분을 갈아 냅니다. 이 방법을 다마신이라고 합니다.<sup>1</sup>

## 무엇이 어렵나

칩이 위로 쌓이면서 구멍이 좁고 깊어졌습니다. 깊이를 폭으로 나눈 값을 종횡비라고 합니다. SK하이닉스는 회로 폭이 10nm보다 작은 D램을 만들려면 커패시터의 종횡비가 100을 넘어야 한다고 설명합니다.<sup>2</sup> 폭이 1m라면 깊이가 100m인 우물을 파는 셈입니다.

[직접 쓰기: 좁고 깊은 구멍의 바닥까지 똑같은 폭으로 파기가 왜 어려운지 생각해 보기]

## 어떤 회사가 있나

식각 장비는 램리서치(미국), 세메스(한국), 옥스퍼드 인스트루먼트(영국) 등이 만듭니다.<sup>3</sup>

[확인 필요: 도쿄일렉트론과 어플라이드 머티어리얼즈의 식각 장비. 각 회사의 연차 보고서로 확인한 뒤 표로 정리]

## 새로 나온 기술

**극저온 식각.** 웨이퍼를 아주 차갑게 만든 상태에서 깎는 방식입니다. 램리서치는 2019년에 처음 양산에 들어갔다고 밝혔고, 2024년 7월에 3세대 장비를 내놓았습니다. 이 회사의 발표로는 3D 낸드의 구멍을 10µm 깊이까지 파면서 위아래 폭 차이를 깊이의 0.1% 아래로 맞춥니다.<sup>4</sup> 이미 양산에 쓰는 기술이며, 숫자는 장비 업체가 스스로 밝힌 값입니다.

## 출처

1. [Semiconductor Front-End Process Episode 4: Etching Fine and Identical Wafer Patterns](https://news.skhynix.com/en/semiconductor-front-end-process-episode-4/), SK hynix Newsroom, 2026년 12월 31일 확인
2. [Etching, Process to Complete Semiconductor Patterning 2](https://news.skhynix.com/en/etching-process-to-complete-semiconductor-patterning-2/), SK hynix Newsroom, 2026년 12월 31일 확인
3. [Six crucial steps in semiconductor manufacturing](https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps), ASML, 2026년 12월 31일 확인
4. [Lam Research Introduces Lam Cryo 3.0](https://www.prnewswire.com/news-releases/lam-research-introduces-lam-cryo-3-0-cryogenic-etch-technology-to-accelerate-scaling-of-3d-nand-for-the-ai-era-302211557.html), Lam Research, 2024년 7월 31일
