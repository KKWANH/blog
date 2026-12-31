---
title: 식각
subtitle: 노광이 그려 놓은 무늬대로 아래층을 파내는 단계입니다. 칩이 위로 쌓이면서 점점 깊은 구멍을 맡게 됐습니다.
lang: ko
showToc: true
draft: true
---

## 스텐실과 모래

노광을 마친 웨이퍼에는 회로 무늬가 있지만, 그 무늬는 곧 벗겨 낼 감광막에 있습니다. 아래층으로 옮겨야 진짜 회로가 됩니다. 유리에 스텐실을 붙이고 모래를 뿜어 무늬를 새기는 일을 떠올리면 됩니다. 감광막이 스텐실이고 식각이 모래입니다. 다 새기고 나면 스텐실은 떼어 냅니다.

- 받는 것: 감광막에 회로 무늬가 난 웨이퍼
- 넘기는 것: 그 무늬가 아래층까지 파인 웨이퍼. 다음은 [이온주입](/notes/semiconductor/process/implant)이나 다음 층의 [증착](/notes/semiconductor/process/deposition)입니다.

## 담그면 옆으로 번진다

```drawing
etch
```

가장 쉬운 방법은 약품에 담그는 것입니다. 습식 식각이라고 합니다. 빠르고, 없앨 물질만 잘 골라 녹입니다. 하지만 액체는 아래로만 가지 않고 감광막 밑으로 파고들어 그림보다 넓게 깎아 버립니다.<sup>1</sup> 이렇게 사방으로 깎이면 등방성, 한쪽으로만 깎이면 이방성이라고 합니다.

선폭이 3~5μm까지 가늘어진 1970년대 중반부터는 기체를 쓰는 건식 식각이 그 자리를 넘겨받았습니다.<sup>2</sup>

## 곡괭이와 삽

건식 식각은 진공으로 만든 방에 기체를 넣고 전기 에너지를 걸어 플라스마로 바꾸면서 시작합니다. 이때 두 가지 입자가 생깁니다. 양이온은 전기를 띠고 있어 전기장을 따라 아래로 곧게 떨어집니다. 라디칼은 반응을 아주 잘하지만 전기를 띠지 않아 사방으로 돌아다닙니다.

언 땅을 판다고 생각해 보세요. 곡괭이로 찍어 금이 간 자리에는 삽이 잘 들어갑니다. 양이온이 바닥을 때려 결합을 약하게 해 놓으면, 라디칼이 그 자리에 붙어 물질을 기체로 바꾸고 진공 펌프가 빨아냅니다. 옆벽은 곡괭이를 맞지 않았으니 삽이 잘 들지 않습니다.<sup>2</sup> 그래서 라디칼이 사방으로 움직여도 구멍은 주로 아래로 깊어집니다.

이 방식이 반응성 이온 식각(RIE)입니다. 양이온만 쓰거나 라디칼만 쓸 때보다 10배쯤 빠릅니다.<sup>2</sup>

## 구리는 날아가지 않는다

깎는다고 했지만 실제로는 고체를 기체로 바꿔 날려 보내는 일입니다. 그러니 무엇을 깎느냐에 따라 넣는 기체도 달라집니다. 실리콘에는 염소 계열을, 더 단단히 묶인 산화막에는 탄소와 불소가 든 센 기체를 씁니다.<sup>2</sup>

구리에는 이 방법이 통하지 않습니다. 반응해서 생긴 물질이 1,000℃가 넘어야 날아가기 때문입니다. 그래서 구리 배선은 순서를 뒤집어 만듭니다. 절연막에 홈을 먼저 파고, 구리를 채운 다음, 넘친 부분을 갈아 냅니다. 다마신이라고 부르는 방법입니다.<sup>1</sup>

잘 깎았는지는 네 가지로 봅니다.

<div class="table"><table><thead><tr><th>기준</th><th>묻는 것</th></tr></thead><tbody><tr><td>선택비</td><td>남겨야 할 물질은 얼마나 덜 깎였나</td></tr><tr><td>방향성</td><td>아래로만 깎였나</td></tr><tr><td>식각 속도</td><td>같은 시간에 얼마나 깊이 깎였나</td></tr><tr><td>균일도</td><td>웨이퍼 어디나 고르게 깎였나</td></tr></tbody></table></div>

넷을 한꺼번에 올리기는 어렵습니다. 기체 압력을 낮추면 방향성이 좋아지지만 반응할 기체도 줄어 느려집니다.<sup>1</sup>

## 100m 우물의 바닥

구멍의 깊이를 폭으로 나눈 값을 종횡비라고 합니다. SK하이닉스는 선폭이 10nm보다 작은 D램을 만들려면, 전하를 담아 두는 커패시터의 종횡비가 100은 되어야 한다고 설명합니다.<sup>2</sup> 폭이 1m라면 깊이가 100m인 우물입니다.

이만큼 깊어지면 곡괭이도 삽도 말을 듣지 않습니다. 미시간대와 삼성전자 연구진이 산화막 식각을 컴퓨터로 계산한 논문에 그 과정이 나옵니다.<sup>3</sup>

먼저 속도가 떨어집니다. 라디칼은 벽에 이리저리 부딪히다가 일부가 입구로 도로 튀어나오고, 깊을수록 바닥까지 가는 수가 줄어듭니다. 바닥에서 생긴 찌꺼기도 같은 길을 거슬러 나오다 벽에 다시 붙곤 합니다. 바닥에 닿는 이온의 힘마저 약해지니, 조건이 같아도 깊어질수록 느려집니다.

그다음은 방향입니다. 양이온은 구멍 깊이 들어가는데 전자는 주로 입구 근처에 내려앉습니다. 구멍 안쪽에 양전하가 쌓이면 뒤따라오는 이온이 거기에 밀려 휩니다. 곧게 파던 구멍이 비틀어지고, 심하면 더 파이지 않습니다.

입구를 덮은 막도 가만있지 않습니다. 오래 깎다 보면 막의 모서리가 닳아 비스듬해지고, 이온이 거기서 튕겨 옆벽을 때립니다. 그러면 구멍 옆이 항아리처럼 불룩해집니다.

## 차갑게 깎기

요즘 쓰는 답 가운데 하나는 온도를 크게 낮추는 것입니다. 미국 램리서치는 극저온 식각을 2019년에 처음 양산에 넣었고 2024년 7월에 3세대를 내놓았습니다. 메모리 칸을 위로 쌓는 3D 낸드에서 깊이 10μm까지 구멍을 파는 장비입니다. 회사는 구멍의 가장 넓은 곳과 좁은 곳의 차이가 깊이의 0.1%보다 작다고 밝혔습니다.<sup>4</sup> 10μm를 팠다면 차이가 10nm 안쪽이라는 말입니다.

일본 도쿄일렉트론은 건식 식각 장비에서 세계 2위라고 스스로 밝힙니다.<sup>5</sup> 한국의 세메스와 영국의 옥스퍼드 인스트루먼트도 식각 장비를 만듭니다.<sup>6</sup>

## 출처

1. [Semiconductor Front-End Process Episode 4: Etching Fine and Identical Wafer Patterns](https://news.skhynix.com/en/semiconductor-front-end-process-episode-4/), SK hynix Newsroom, 2026년 12월 31일 확인
2. [Etching, Process to Complete Semiconductor Patterning 2](https://news.skhynix.com/en/etching-process-to-complete-semiconductor-patterning-2/), SK hynix Newsroom, 2026년 12월 31일 확인
3. [Plasma etching of high aspect ratio features in SiO2 using Ar/C4F8/O2 mixtures](https://doi.org/10.1116/1.5090606), Huang 외, J. Vac. Sci. Technol. A 37, 031304, 2019년
4. [Lam Research Introduces Lam Cryo 3.0](https://www.prnewswire.com/news-releases/lam-research-introduces-lam-cryo-3-0-cryogenic-etch-technology-to-accelerate-scaling-of-3d-nand-for-the-ai-era-302211557.html), Lam Research, 2024년 7월 31일
5. [Products](https://www.tel.com/product/), Tokyo Electron, 2026년 12월 31일 확인
6. [Six crucial steps in semiconductor manufacturing](https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps), ASML, 2026년 12월 31일 확인
