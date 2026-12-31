---
title: 식각
subtitle: 감광막에 만든 무늬대로 아래층을 깎아 내는 공정입니다. 습식과 건식의 차이, 깊은 구멍을 팔 때의 문제, 최근 기술을 정리했습니다.
lang: ko
updated: 2026-12-31
showToc: true
draft: true
---

식각(etching)은 감광막에 만들어진 무늬를 따라 아래층의 필요 없는 부분을 깎아 내는 공정입니다. 노광이 무늬를 그리는 단계라면 식각은 그 무늬를 실제 재료에 옮기는 단계입니다. 깎고 나면 남은 감광막은 제거합니다.

- 앞 단계에서 받는 것: [노광](/notes/semiconductor/process/litho)을 마쳐 감광막에 회로 무늬가 생긴 웨이퍼
- 다음 단계로 넘기는 것: 무늬가 아래층까지 옮겨진 웨이퍼. 다음은 [이온주입](/notes/semiconductor/process/implant)이나 다음 층의 [증착](/notes/semiconductor/process/deposition)입니다.

## 습식과 건식

```drawing
etch
```

습식 식각은 웨이퍼를 화학 용액에 담가 녹이는 방법이고, 건식 식각은 진공 챔버에서 기체와 플라스마로 깎는 방법입니다.

<div class="table"><table><thead><tr><th></th><th>습식</th><th>건식</th></tr></thead><tbody><tr><td>사용하는 것</td><td>화학 용액</td><td>기체, 플라스마</td></tr><tr><td>방향</td><td>등방성. 모든 방향으로 깎임</td><td>이방성. 주로 아래로 깎임</td></tr><tr><td>장점</td><td>빠르고 선택비가 높음</td><td>무늬의 폭을 유지하며 깎을 수 있음</td></tr><tr><td>단점</td><td>감광막 아래까지 파고들어 폭이 넓어짐</td><td>장비가 비싸고 플라스마 손상이 생길 수 있음</td></tr></tbody></table></div>

선폭이 넓을 때는 옆으로 조금 깎여도 괜찮았지만, 선폭이 3~5μm까지 줄어든 1970년대 중반부터는 건식 식각이 주된 방법이 되었습니다.<sup>1</sup> 지금도 습식은 막 전체를 벗겨 내거나 세정할 때 씁니다. 미세한 회로를 만드는 핵심 층에는 쓰지 않습니다.<sup>2</sup>

## 반응성 이온 식각

건식 식각에서 가장 널리 쓰는 방법은 반응성 이온 식각(RIE, reactive ion etching)입니다. 진공 챔버에 기체를 넣고 전기 에너지를 가해 플라스마로 만들면 식각에 쓰이는 입자 두 가지가 생깁니다.

- **양이온**: 전기를 띠므로 전기장을 따라 웨이퍼 쪽으로 수직에 가깝게 가속됩니다. 표면에 부딪혀 원자 사이의 결합을 약하게 만듭니다.
- **라디칼**: 전기를 띠지 않고 반응성이 큰 입자입니다. 모든 방향으로 움직이면서 표면의 물질과 화학 반응을 일으킵니다.

양이온이 때려 결합이 약해진 바닥에서는 라디칼의 반응이 빨라집니다. 반응으로 생긴 물질은 기체가 되어 진공 펌프로 배출됩니다. 옆벽은 이온을 거의 맞지 않아 반응이 느립니다. 그래서 라디칼이 사방으로 움직여도 식각은 주로 아래로 진행됩니다. 두 입자를 함께 쓰면 한 가지만 쓸 때보다 식각 속도가 약 10배 빠릅니다.<sup>1</sup>

## 재료와 기체

식각하려면 반응으로 생긴 물질이 기체로 날아가야 합니다. 그래서 깎을 재료에 따라 기체가 다릅니다.

<div class="table"><table><thead><tr><th>깎을 재료</th><th>주로 쓰는 기체</th><th>참고</th></tr></thead><tbody><tr><td>실리콘</td><td>염소 계열</td><td></td></tr><tr><td>실리콘 산화막</td><td>탄소와 불소를 포함한 기체</td><td>결합이 강해 더 강한 조건이 필요</td></tr><tr><td>구리</td><td>건식 식각을 쓰지 않음</td><td>반응 생성물이 기체가 되려면 1,000℃가 넘어야 함</td></tr></tbody></table></div>

구리 배선은 다마신(damascene) 공정으로 만듭니다. 절연막에 먼저 홈을 파고 구리를 채운 다음, 표면에 남은 구리를 화학적 기계적 연마(CMP)로 제거합니다.<sup>1, 2</sup>

## 식각 품질을 보는 기준

- **선택비(selectivity)**: 깎을 재료와 남겨야 할 재료의 식각 속도 비율입니다. 선택비가 낮으면 감광막이나 아래층까지 깎입니다.
- **방향성(directionality)**: 수직으로 깎이는 정도입니다.
- **식각 속도(etch rate)**: 단위 시간에 깎이는 두께입니다. 생산량과 직접 관련됩니다.
- **균일도(uniformity)**: 웨이퍼의 중심과 가장자리, 웨이퍼와 웨이퍼 사이에서 결과가 얼마나 같은지를 나타냅니다.

이 기준들은 서로 영향을 줍니다. 챔버의 압력을 낮추면 입자끼리 덜 부딪혀 방향성이 좋아지지만, 반응할 기체가 줄어 식각 속도가 느려집니다.<sup>2</sup>

식각 시간도 정확해야 합니다. 덜 깎이면(under-etch) 위아래 층이 연결되지 않고, 너무 깎이면(over-etch) 아래층이 손상됩니다.

## 종횡비가 클 때 생기는 문제

구멍의 깊이를 폭으로 나눈 값을 종횡비(aspect ratio)라고 합니다. 메모리 칩은 면적을 줄이려고 구조를 위로 쌓기 때문에 종횡비가 계속 커지고 있습니다. SK하이닉스는 선폭 10nm 미만의 D램에서 커패시터의 종횡비가 100 정도까지 커져야 한다고 설명합니다.<sup>1</sup>

미시간대학교와 삼성전자 연구진은 산화막에 깊은 구멍을 파는 과정을 시뮬레이션했습니다.<sup>3</sup> 논문에 나온 주요 문제는 다음과 같습니다.

<div class="table"><table><thead><tr><th>현상</th><th>결과</th><th>원인</th></tr></thead><tbody><tr><td>ARDE</td><td>깊어질수록 식각 속도가 느려짐</td><td>라디칼이 바닥까지 도달하기 어렵고, 생성물이 나오다가 벽에 다시 붙음</td></tr><tr><td>휨(twisting)</td><td>구멍이 비틀어지거나 식각이 멈춤</td><td>구멍 안에 쌓인 양전하가 뒤따라오는 이온의 방향을 바꿈</td></tr><tr><td>보잉(bowing)</td><td>구멍의 중간이 넓어짐</td><td>마스크 모서리가 깎이면서 이온이 비스듬히 튕겨 옆벽을 때림</td></tr></tbody></table></div>

ARDE(aspect ratio dependent etching)가 있으면 같은 웨이퍼에서 폭이 다른 구멍들의 깊이도 달라집니다. 좁은 구멍이 더 느리게 깎이기 때문입니다.

## 최근 기술

### 극저온 식각

웨이퍼의 온도를 크게 낮춘 상태에서 식각하는 방법입니다. 3D 낸드에서 메모리 셀을 연결하는 깊은 구멍(채널 홀)을 뚫을 때 씁니다. [램리서치](/notes/semiconductor/companies/lam-research)는 2019년에 이 기술을 처음 양산에 적용했고, 2024년 7월에 3세대인 Lam Cryo 3.0을 발표했습니다. 회사 발표에 따르면 깊이 10μm까지 식각할 수 있고, 구멍의 가장 넓은 곳과 가장 좁은 곳의 지름 차이가 깊이의 0.1% 미만입니다.<sup>4</sup> 깊이가 10μm이면 차이가 10nm 미만입니다.

### 원자층 식각

원자층 식각(ALE, atomic layer etching)은 표면의 원자층만 반응시키는 단계와 반응한 층만 제거하는 단계를 번갈아 반복하는 방법입니다. 각 단계가 표면의 한 층에서 스스로 멈추기 때문에 깎는 두께를 정밀하게 조절할 수 있습니다. 제거 방법에 따라 이온을 쓰는 이방성 방식과 열을 쓰는 등방성 방식으로 나뉩니다. 단계를 반복해야 해서 속도가 느린 것이 단점입니다.<sup>5</sup>

## 장비 회사

- **램리서치(미국)**: 식각과 증착 장비를 주로 만듭니다.
- **[도쿄일렉트론](/notes/semiconductor/companies/tokyo-electron)(일본)**: 건식 식각 장비 점유율이 세계 2위라고 밝히고 있습니다.<sup>6</sup>
- **[어플라이드 머티어리얼즈](/notes/semiconductor/companies/applied-materials)(미국)**: 식각을 포함해 여러 공정의 장비를 만듭니다.<sup>7</sup>
- **세메스(한국), 옥스퍼드 인스트루먼트(영국)**: ASML의 공정 설명 글에서 식각 장비 회사로 소개합니다.<sup>8</sup>

## 출처

1. [Etching, Process to Complete Semiconductor Patterning 2](https://news.skhynix.com/en/etching-process-to-complete-semiconductor-patterning-2/), SK hynix Newsroom, 2026년 12월 31일 확인
2. [Semiconductor Front-End Process Episode 4](https://news.skhynix.com/en/semiconductor-front-end-process-episode-4/), SK hynix Newsroom, 2026년 12월 31일 확인
3. [Plasma etching of high aspect ratio features in SiO2 using Ar/C4F8/O2 mixtures](https://doi.org/10.1116/1.5090606), Huang 외, J. Vac. Sci. Technol. A 37, 031304, 2019년
4. [Lam Research Introduces Lam Cryo 3.0](https://www.prnewswire.com/news-releases/lam-research-introduces-lam-cryo-3-0-cryogenic-etch-technology-to-accelerate-scaling-of-3d-nand-for-the-ai-era-302211557.html), Lam Research, 2024년 7월 31일
5. [Atomic layer etching](https://en.wikipedia.org/wiki/Atomic_layer_etching), Wikipedia, 2026년 12월 31일 확인
6. [Products](https://www.tel.com/product/), Tokyo Electron, 2026년 12월 31일 확인
7. [Applied Materials](https://en.wikipedia.org/wiki/Applied_Materials), Wikipedia, 2026년 12월 31일 확인
8. [Six crucial steps in semiconductor manufacturing](https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps), ASML, 2026년 12월 31일 확인
