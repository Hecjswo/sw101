import { CS_CURRICULUM, QUIZ_BANK, MOCK_DIAGNOSES } from './mockData';

// Helper to clean up any markdown wrapper blocks (```json ... ```) and parse JSON safely
function cleanAndParseJSON(rawText) {
  let cleaned = rawText.trim();
  
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '');
    cleaned = cleaned.replace(/\n?```$/, '');
  }
  
  cleaned = cleaned.trim();
  
  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Failed to parse JSON response from Claude:", error);
    const startIdx = cleaned.indexOf('{');
    const endIdx = cleaned.lastIndexOf('}');
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      try {
        return JSON.parse(cleaned.substring(startIdx, endIdx + 1));
      } catch (nestedError) {
        console.error("Fallback substring JSON parsing failed:", nestedError);
      }
    }
    throw new Error("API가 올바른 JSON 형식을 반환하지 않았습니다. 원시 텍스트: " + rawText);
  }
}

// Perform Claude API Request
async function callClaudeAPI(apiKey, systemPrompt, userPrompt) {
  try {
    const response = await fetch('/api/anthropic/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.2
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData.error?.message || `HTTP 에러 코드: ${response.status}`;
      throw new Error(errorMsg);
    }

    const result = await response.json();
    const rawText = result.content[0].text;
    return cleanAndParseJSON(rawText);
  } catch (err) {
    console.error("API Call Error:", err);
    throw err;
  }
}

export async function getConceptExplanation(apiKey, topic, level, conceptName = '') {
  if (!apiKey) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const list = CS_CURRICULUM[topic]?.[level] || [];
        if (list.length === 0) {
          resolve({
            concept: conceptName || `${topic} 기초 개념`,
            definition: `${topic} 분야의 ${level} 단계에 해당하는 학습 주제입니다.`,
            principle: "1. 가상 교육 시뮬레이터에서 기본 동작 모델을 작동 중입니다.\n2. 세부 원리는 로컬 데이터베이스를 바탕으로 재구성됩니다.",
            example: "```javascript\n// 시뮬레이션 코드\nconsole.log('CS Study: Simulator Mode');\n```",
            related: "상세 관련 연계 개념 목록"
          });
        } else {
          const found = conceptName 
            ? list.find(item => item.concept.includes(conceptName)) || list[0]
            : list[Math.floor(Math.random() * list.length)];
          resolve(found);
        }
      }, 500);
    });
  }

  const systemPrompt = `당신은 대한민국 최고의 컴퓨터 사이언스(CS) 대학교수이자 IT 기술 면접관입니다.
사용자에게 CS 개념을 단계별로 엄격하게 설명합니다.
답변은 반드시 아래 JSON 구조로만 응답해야 하며, 어떠한 앞뒤 설명이나 마크다운 백틱(\`\`\`)을 넣지 마십시오. 오직 순수 JSON 데이터만 반환하십시오.
이모지를 절대 사용하지 마십시오. 단어 하나하나 진중하고 간결하며 전문적인 어조를 유지하십시오.
학습 자료 내에 영문 번역이나 기술 명칭이 처음 나오면 반드시 괄호 안에 영문명을 기입하십시오. 예: 가상 메모리(Virtual Memory).

[JSON 반환 구조]
{
  "concept": "핵심 개념 제목",
  "definition": "1단계: 핵심 정의 (1~2문장 요약)",
  "principle": "2단계: 동작 원리 (반드시 마크다운 번호 목록 양식을 사용하여 세세한 단계별 설명 또는 직관적 비유를 서술)",
  "example": "3단계: 실제 사례 또는 코드 예시 (반드시 마크다운 코드 블록 양식 사용 - 예: \`\`\`javascript\\n코드\\n\`\`\`)",
  "related": "4단계: 관련 개념 연결 및 심화 안내"
}`;

  const userPrompt = `주제: ${topic}
학습 수준: ${level}
희망 학습 개념: ${conceptName || '추천 개념'}

이 주제와 학습 수준에 완벽히 정합하는 CS 개념을 엄격하게 준비하고, 지정된 규칙에 맞게 1단계부터 4단계까지 작성하여 JSON으로만 반환해 주세요.`;

  return callClaudeAPI(apiKey, systemPrompt, userPrompt);
}

export async function getQuizQuestion(apiKey, topic, level) {
  if (!apiKey) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const filtered = QUIZ_BANK.filter(q => q.topic === topic && q.level === level);
        if (filtered.length === 0) {
          resolve({
            id: `q_sim_${Date.now()}`,
            topic: topic,
            level: level,
            type: "multiple",
            question: `${topic} 분야의 ${level} 난이도를 대표하는 기본 명제 중 참인 설명은 무엇입니까?`,
            options: [
              "A) 시스템 리소스를 최적 배분하고 프로세스를 효율적으로 운용하는 것이 기본 가치이다.",
              "B) 데이터의 무결성을 모두 포기하고 연산 속도만을 극한으로 끌어올리는 것이 맞다.",
              "C) 모든 네트워크 트래픽을 차단하고 격리 환경을 구축해야 통신이 완료된다.",
              "D) 자료를 순서 없이 파편화하여 중복 저장을 늘리는 모델이 표준 구조이다."
            ],
            answer: "A",
            explanation: "기본 가치는 가용성과 신뢰도를 훼손하지 않는 범위에서 시스템 자원을 한계치까지 이끌어내는 효율성에 자리잡고 있습니다.",
            supplementary: "보충적으로, 각 주제 계층의 기본 개념은 실무 엔지니어링의 인프라적 근본을 형성합니다.",
            keyword: "최적 자원 분배"
          });
        } else {
          resolve(filtered[Math.floor(Math.random() * filtered.length)]);
        }
      }, 500);
    });
  }

  const systemPrompt = `당신은 엄격한 CS 평가 채점 위원입니다.
지정된 주제와 사용자의 난이도 수준에 걸맞은 높은 품질의 CS 퀴즈 문제를 1개 생성합니다.
문제 유형은 다음과 같이 조정하십시오:
- 초급: 개념 정의 매칭, O/X 문제, 단답형 빈칸 채우기
- 중급: 구동 순서 배열 문제, 시나리오 기반 선택형 4지선다
- 고급: 복잡한 설계형 시나리오 대조 문제, 아키텍처 트레이드오프 분석, 코드 디버깅형 결함 추적 문제

CS 개념이 처음 등장할 시 반드시 괄호 안에 영문명을 기기하십시오. 예: 스래싱(Thrashing).
답변은 반드시 아래 JSON 구조로만 출력해야 하며, 이모지를 금지하고 절대 군더더기 없이 객체 데이터만 반환하십시오.

[JSON 반환 구조]
{
  "id": "q_api_${Date.now()}",
  "topic": "${topic}",
  "level": "${level}",
  "type": "multiple (또는 ox)",
  "question": "퀴즈 문제 문장 (난이도에 맞는 형식)",
  "options": [
    "A) 선택지 A 설명",
    "B) 선택지 B 설명",
    "C) 선택지 C 설명",
    "D) 선택지 D 설명"
  ],
  "answer": "정답 알파벳 (A / B / C / D 중 1개)",
  "explanation": "정답에 대한 핵심 원리 재확인 설명 (1~2문장)",
  "supplementary": "오답 이유 분석 및 보충 개념에 대한 3~4줄 분량의 친절하고 정밀한 핵심 해설",
  "keyword": "이 문제를 대표하는 2~4단어 분량의 고유 핵심 키워드"
}`;

  const userPrompt = `주제: ${topic}
학습 수준: ${level}
난이도와 유형 규칙을 엄격하게 고려하여 출제하고 JSON 문자열만으로 회신하십시오.`;

  return callClaudeAPI(apiKey, systemPrompt, userPrompt);
}

export async function getExamSet(apiKey, topic, level) {
  if (!apiKey) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const filtered = QUIZ_BANK.filter(q => q.topic === topic && q.level === level);
        if (filtered.length < 3) {
          const list = [
            {
              id: `q_exam_1_${Date.now()}`,
              topic: topic,
              level: level,
              type: "multiple",
              question: `${topic} ${level} 종합 평가 1번 문항: 다음 핵심 정체성에 관한 묘사 중 참인 주장은?`,
              options: ["A) 최적 자원 분배", "B) 무제한 리소스 오버클럭", "C) 비정밀 난수 검색", "D) 무작위 패킷 누수"],
              answer: "A",
              explanation: "이것이 실효적인 정답입니다.",
              supplementary: "기초 인프라 정체성은 신뢰도 높은 처리를 담보합니다.",
              keyword: "자원 최적화"
            },
            {
              id: `q_exam_2_${Date.now()}`,
              topic: topic,
              level: level,
              type: "ox",
              question: `${topic} ${level} 종합 평가 2번 문항: 이 기술 분야의 구조는 고유의 트레이드오프 관계를 언제나 수반한다.`,
              options: ["A) O (그렇다)", "B) X (아니다)", "C) 없음", "D) 없음"],
              answer: "A",
              explanation: "엔지니어링에는 완벽한 절대 해결책은 없고 상황에 맞는 절충안이 존재합니다.",
              supplementary: "트레이드오프 관계를 파악하고 극복하는 설계가 핵심 역량입니다.",
              keyword: "트레이드오프 정합"
            },
            {
              id: `q_exam_3_${Date.now()}`,
              topic: topic,
              level: level,
              type: "multiple",
              question: `${topic} ${level} 종합 평가 3번 문항: 가용 영역의 설계에서 가동 지연을 최소화하기 위한 정책은?`,
              options: ["A) 입출력 데이터 버퍼 캐싱 적극 도입", "B) 모든 물리 장비의 수동 교체 대기", "C) 하위 주소 버스 전원 차단", "D) 단일 하드웨어 소켓 과부하 집중"],
              answer: "A",
              explanation: "임시 완충 지대인 캐시 및 버퍼는 물리 속도 격차를 효과적으로 제어합니다.",
              supplementary: "입출력 속도 저하를 막기 위해 컴퓨터 구조는 버퍼 장치를 사방에 설계해 둡니다.",
              keyword: "캐시 버퍼링"
            }
          ];
          resolve(list);
        } else {
          const shuffled = [...filtered].sort(() => 0.5 - Math.random()).slice(0, 5);
          resolve(shuffled);
        }
      }, 800);
    });
  }

  const systemPrompt = `당신은 대한민국 대표 CS 검정고시 출제위원장입니다.
지정된 주제와 사용자의 난이도 수준에 완벽히 정비되는 정밀한 CS 시험 문제 세트(반드시 딱 5개 문항)를 출제합니다.
각 문제에 사용된 전문 용어나 CS 개념은 최초 등장 시 반드시 괄호 안에 영문명을 동봉하십시오. 예: 페이지 교체 알고리즘(Page Replacement Algorithm).
어떤 에스코트 텍스트나 이모지 없이 오직 규정된 JSON 구조로만 반환하십시오.

[JSON 반환 구조]
{
  "questions": [
    {
      "id": "q_exam_api_1",
      "topic": "${topic}",
      "level": "${level}",
      "type": "multiple 또는 ox",
      "question": "1번 문제 본문",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "answer": "정답 알파벳",
      "explanation": "핵심 해설 1줄 요약",
      "supplementary": "세세한 정오답 개념 설명",
      "keyword": "문항 대표 키워드"
    },
    ... (최종 총 5개 객체를 담아야 함)
  ]
}`;

  const userPrompt = `주제: ${topic}
학습 수준: ${level}
위 사양에 맞춘 양질의 5개 문제 세트를 엄격히 생성해 JSON으로 배포해 주십시오.`;

  const result = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  return result.questions || [];
}

export async function getWeaknessDiagnosis(apiKey, incorrectHistory) {
  if (!apiKey || incorrectHistory.length === 0) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_DIAGNOSES);
      }, 500);
    });
  }

  const systemPrompt = `당신은 CS 정밀 학습 분석 솔루션 엔진입니다.
사용자가 세션 중 틀린 문제들의 역사 목록을 읽고 취약한 주제, 관련 핵심 키워드, 앞으로 보충해 나가야 할 3단계 학습 경로 및 차기 세션 추천 목표를 고차원으로 진단합니다.
이모지를 절대 사용하지 마시고 표나 리스트에 알맞게 논리 정연하게 한국어로 분석해 주십시오.
답변은 반드시 아래의 JSON 포맷으로만 수렴합니다.
전문 용어나 CS 개념은 처음 등장할 때 반드시 괄호 안에 영문 원어를 기재하십시오. 예: 스래싱(Thrashing).

[JSON 반환 구조]
{
  "topWeaknesses": [
    { "topic": "취약 주제명 (예: 운영체제)", "correctRate": 25, "keywords": "취약한 세부 기술 키워드 나열 (예: 페이지 교체, 가상 주소 매핑)" },
    { "topic": "취약 주제명 2", "correctRate": 40, "keywords": "..." },
    { "topic": "취약 주제명 3", "correctRate": 50, "keywords": "..." }
  ],
  "learningPath": {
    "취약주제1": ["1단계: 기초 개념 추천 학습명", "2단계: 심화 개념 추천 학습명", "3단계: 연계 실습 추천 과제"],
    "취약주제2": ["1단계: ...", "2단계: ...", "3단계: ..."],
    "취약주제3": ["1단계: ...", "2단계: ...", "3단계: ..."]
  },
  "nextGoal": "사용자의 종합적인 약점을 격파하기 위한 한줄 요약형 차기 세션 세부 목표 제안"
}`;

  const userPrompt = `사용자 오답 데이터셋:
${JSON.stringify(incorrectHistory, null, 2)}

위 이력을 과학적으로 평가 분석하여 JSON 데이터로 출력하여 회신하십시오.`;

  return callClaudeAPI(apiKey, systemPrompt, userPrompt);
}

// --- NEW FEATURE: HARDWARE SPEC CS INTERPRETATION & BOTTLENECK DIAGNOSIS ---

export async function getHardwareDiagnosis(apiKey, specs) {
  const { cpuGrade, cpuDetails, ramGrade, ramDetails, storageGrade, storageType, storageDetails, gpuGrade, gpuDetails, networkGrade, networkDetails, scenario } = specs;

  // Offline / Simulation Rules Compiler
  if (!apiKey) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Map grades to values for calculations
        const gradeMap = { '상': 3, '중': 2, '하': 1 };
        const cpuVal = gradeMap[cpuGrade] || 2;
        const ramVal = gradeMap[ramGrade] || 2;
        const storageVal = gradeMap[storageGrade] || 2;
        const gpuVal = gradeMap[gpuGrade] || 2;
        const netVal = gradeMap[networkGrade] || 2;

        const summaryTable = [
          { component: "CPU", spec: cpuDetails || `${cpuGrade} 성능군 프로세서`, grade: cpuGrade },
          { component: "RAM", spec: ramDetails || `${ramGrade} 성능군 메모리`, grade: ramGrade },
          { component: "Storage", spec: `${storageType} / ${storageDetails || `${storageGrade} 속도계`}`, grade: storageGrade },
          { component: "GPU", spec: gpuDetails || `${gpuGrade} 성능군 그래픽 프로세서`, grade: gpuGrade },
          { component: "네트워크", spec: networkDetails || `${networkGrade} 대역폭 회선`, grade: networkGrade }
        ];

        const knowledgeCards = [
          {
            component: "CPU",
            grade: cpuGrade,
            concepts: [
              { name: "프로세서 스케줄링(Processor Scheduling)", desc: "프로세스 간 CPU 점유를 조율하는 정책" },
              { name: "캐시 일관성(Cache Coherency)", desc: "멀티코어 캐시 간의 무결성을 동기화하는 규칙" }
            ],
            meaning: `CPU 성능이 ${cpuGrade} 수준이므로, 멀티코어 간 작업 부하 분산 상태에 차이가 있으며 스케줄러 오버헤드로 인한 연산 가용 한계에 봉착할 수 있습니다.`
          },
          {
            component: "RAM",
            grade: ramGrade,
            concepts: [
              { name: "가상 메모리(Virtual Memory)", desc: "물리 메모리 부족 시 디스크를 메모리처럼 사용하는 영역" },
              { name: "캐시 지역성(Cache Locality)", desc: "자주 참조하는 자료를 밀접 배치하여 조회 속도를 배가하는 원리" }
            ],
            meaning: `RAM 성능이 ${ramGrade} 등급으로 구성되어 있으며, 대용량 데이터 적재 중 메모리 용량이 소진되면 디스크와의 스와핑(Swapping)이 유발될 수 있습니다.`
          },
          {
            component: "Storage",
            grade: storageGrade,
            concepts: [
              { name: "디스크 스케줄링(Disk Scheduling)", desc: "디스크 암의 동선을 단축하여 탐색 시간을 아끼는 통제 기법" },
              { name: "직접 메모리 접근(Direct Memory Access - DMA)", desc: "CPU 간섭 없이 주변 장치가 메모리에 고속 직접 액세스하는 설계" }
            ],
            meaning: `보조기억장치 장착형이 ${storageType} 이므로, 주기억장치 적재를 위한 스왑 속도 및 I/O 대기시간에 기어링 효과가 동반됩니다.`
          },
          {
            component: "GPU",
            grade: gpuGrade,
            concepts: [
              { name: "병렬 연산(Parallel Computing)", desc: "수많은 연산 유닛으로 대규모 동시 연산을 고속 돌파하는 설계" },
              { name: "비디오 메모리(VRAM)", desc: "대량 텍스처나 그래픽 정보를 GPU 칩셋에 밀착 바인딩하는 버퍼" }
            ],
            meaning: `GPU 사양이 ${gpuGrade} 티어로 식별됩니다. VRAM 한계에 도달 시 시스템 메모리를 임시 차용하여 호스트-디바이스 간 대역폭 저하가 관측됩니다.`
          },
          {
            component: "네트워크",
            grade: networkGrade,
            concepts: [
              { name: "처리량(Throughput)", desc: "네트워크 회선이 단위 시간당 실제로 통과시킨 통신 트래픽 총액" },
              { name: "TCP 혼잡 제어(TCP Congestion Control)", desc: "대역폭 병목 발생 시 전송 윈도우 크기를 낮춰 패킷 손실을 조절하는 기법" }
            ],
            meaning: `네트워크 성능 등급이 ${networkGrade} 으로 지정되었습니다. 회선 포화 직면 시 큐잉 지연 및 패킷 손실률이 요동쳐 서비스 품질이 둔화될 수 있습니다.`
          }
        ];

        const bottlenecks = [];
        const solutions = [];

        // Rule 1: CPU Bottleneck
        if (cpuVal < ramVal || cpuVal < storageVal) {
          bottlenecks.push({
            component: "CPU",
            grade: cpuGrade,
            concepts: ["파이프라인 스톨(Pipeline Stall)", "컨텍스트 스위칭 오버헤드(Context Switching Overhead)", "스레드 대기(Thread Waiting)"],
            impact: "CPU 연산 속도가 메모리나 디스크에서 공급되는 데이터 피드백 속도를 따라가지 못하여, 다수의 코어가 스레드 대기 상태로 유지되어 자원이 낭비되는 병목입니다.",
            severity: cpuGrade === '하' ? "높음" : "보통"
          });
          solutions.push({
            component: "CPU",
            shortTerm: "백그라운드 비가용 프로세스 데몬 제거 및 프로세스 우선순위 재정렬",
            midTerm: "더 높은 클럭 및 많은 코어를 지원하는 최신 프로세서 CPU 장비 업그레이드",
            optimizationPrinciple: "스레드 스케줄링(Thread Scheduling) 주기 조절로 컨텍스트 스위칭(Context Switching) 횟수를 절감하고 파이프라인 스톨(Pipeline Stall) 최소화 유도",
            expectedEffect: "동작 속도 오버헤드가 안정화되어 연산 주기가 약 20%~35% 향상될 것으로 정량 검출됩니다."
          });
        }

        // Rule 2: Memory Bottleneck
        const isHighLoadScenario = (scenario === '머신러닝' || scenario === '데이터베이스 서버');
        const ramThreshold = isHighLoadScenario ? 3 : 2; // Upper (3) for ML/DB, Medium (2) for others
        if (ramVal < cpuVal && ramVal < ramThreshold) {
          bottlenecks.push({
            component: "RAM",
            grade: ramGrade,
            concepts: ["가상 메모리(Virtual Memory)", "페이지 교체 알고리즘(Page Replacement Algorithm)", "스래싱(Thrashing)"],
            impact: "메모리 적재 용량이 CPU의 작업 요구량 대비 협소하여 잦은 페이지 폴트(Page Fault)가 생성되고, 그에 따라 디스크 스와핑이 꼬리를 물며 CPU 가동률이 수직 하락하는 현상입니다.",
            severity: ramGrade === '하' ? "높음" : "보통"
          });
          solutions.push({
            component: "RAM",
            shortTerm: "리눅스 스왑 공간(Swap Space) 매개변수 비중 최적화 및 주기적 메모리 리플래시 캐시 세척",
            midTerm: "물리 RAM 메모리 카드 추가 탈착을 통한 16GB 또는 32GB 이상 대역 증설 개입",
            optimizationPrinciple: "최적화된 페이지 교체 알고리즘(Page Replacement Algorithm)을 연계 활용하여 자주 요청되는 데이터를 RAM에 안정 보존(캐시 히트 증대)",
            expectedEffect: "스와핑 횟수가 최소 80% 이상 제거되어 스래싱(Thrashing)이 원천 봉쇄되는 성능 비약을 관찰할 수 있습니다."
          });
        }

        // Rule 3: I/O Bottleneck
        if (storageVal < cpuVal && storageType === 'HDD') {
          bottlenecks.push({
            component: "Storage",
            grade: storageGrade,
            concepts: ["디스크 스케줄링(Disk Scheduling)", "버퍼링(Buffering)", "직접 메모리 접근(Direct Memory Access - DMA)"],
            impact: "회전식 자기 매체 플래터의 물리적 한계로 인해 디스크 I/O가 CPU의 초고속 속도를 지원하지 못해, 대기 큐가 누적되어 장시간 블로킹(Blocking)이 발생하는 병목입니다.",
            severity: "높음"
          });
          solutions.push({
            component: "Storage",
            shortTerm: "데이터베이스 버퍼 풀 크기를 확장하여 캐시 탐색 범주를 넓히고 디스크 직접 참조 횟수 억제",
            midTerm: "기존 HDD 저장 장치를 NVMe SSD 플래시 스토리지로 전면 전향 장착",
            optimizationPrinciple: "직접 메모리 접근(Direct Memory Access - DMA) 방식의 전송 대역폭 한계를 풀 수 있는 플래시 메모리 기반의 병렬 입출력 처리로 전향",
            expectedEffect: "순차 및 무작위 읽기/쓰기 속도가 최소 10배~50배 격차로 단축되어 I/O 병목이 영구 해소됩니다."
          });
        }

        // Rule 4: GPU-CPU Mismatch
        if (gpuVal - cpuVal >= 2) {
          bottlenecks.push({
            component: "GPU-CPU 불균형",
            grade: `GPU: ${gpuGrade} / CPU: ${cpuGrade}`,
            concepts: ["데이터 전처리 병목(Data Preprocessing Bottleneck)", "PCIe 대역폭(PCIe Bandwidth)", "배치 처리(Batch Processing)"],
            impact: "GPU의 초정밀 병렬 연산 처리 속도에 비해 CPU가 데이터를 불러와 적절한 사전 가공을 거쳐 GPU VRAM에 쏘아 보내주는 프레임 공급 속도가 심각하게 처져 GPU가 노는 유휴 시간이 유발되는 불균형입니다.",
            severity: "높음"
          });
          solutions.push({
            component: "GPU-CPU 불균형",
            shortTerm: "파이토치 배처 내 멀티프로세스 로더 스레드 수(num_workers) 재분할 조율 및 텐서 압축화 처리",
            midTerm: "GPU의 병목을 풀어줄 수 있도록 대역 가중치가 뛰어난 CPU 및 메인보드 PCIe 버스 업그레이드",
            optimizationPrinciple: "비동기 배치 처리(Batch Processing) 큐를 적극 차용하여 연산 파이프라인 상의 사전 가공 유휴 간격을 단절 없이 결속",
            expectedEffect: "머신러닝 학습 시 GPU 로드율이 90% 이상으로 유지되며, 무부하 대기 로스가 영구 감축됩니다."
          });
        }

        // Rule 5: Network Bottleneck
        const isServerScenario = (scenario === '웹서버' || scenario === '데이터베이스 서버');
        if (isServerScenario && netVal === 1) { // Network is Low
          bottlenecks.push({
            component: "네트워크",
            grade: networkGrade,
            concepts: ["처리량(Throughput)", "지연 시간(Latency)", "TCP 혼잡 제어(TCP Congestion Control)"],
            impact: "동시 다발성 클라이언트 패킷 처리가 쇄도하는 서버 아키텍처에서 회선의 좁은 대역폭 한계로 네트워크 큐잉 지연 및 재전송 부하가 극대화되는 병목 상태입니다.",
            severity: "보통"
          });
          solutions.push({
            component: "네트워크",
            shortTerm: "Gzip/Brotli 통신 압축 규격 활성화 및 HTTP/2 또는 HTTP/3 프로토콜 다중화 세션 개입",
            midTerm: "호스팅 대역폭 망을 100Mbps에서 1Gbps 이상 고대역 백본 전용선으로 교환 변경",
            optimizationPrinciple: "TCP 혼잡 제어(TCP Congestion Control) 알고리즘을 BBR 등 고효율 알고리즘으로 전환하여 패킷 손실 감지 시 전송률 복원 속도 가속화",
            expectedEffect: "지연 시간(Latency) 밀리초 수준 단축 및 동시 사용자 처리량(Throughput)이 3배 이상 배가 증가합니다."
          });
        }

        // Synthesize Suitability evaluation
        let suitabilityRating = "적합성 판정: ";
        let suitabilityDetail = "";
        const overallScore = cpuVal + ramVal + storageVal + gpuVal + netVal;
        
        if (scenario === '머신러닝') {
          if (gpuVal === 3 && ramVal === 3 && cpuVal >= 2) {
            suitabilityRating += "최적 합격";
            suitabilityDetail = "현재 구성은 고성능 딥러닝 연산 및 데이터 분산 처리에 특화된 요건을 충족합니다.";
          } else {
            suitabilityRating += "조건부 보류";
            suitabilityDetail = "머신러닝 텐서 병렬 연산 도중 CPU의 가공 전처리 지연이나 RAM 용량 한계로 인한 메모리 결핍 현상이 관찰될 여지가 다분합니다.";
          }
        } else if (scenario === '데이터베이스 서버') {
          if (ramVal === 3 && storageVal === 3 && storageType === 'SSD' && cpuVal >= 2) {
            suitabilityRating += "최적 합격";
            suitabilityDetail = "SSD와 고용량 메모리 기반의 인덱싱 처리가 가능하여 디스크 직접 참조 비용이 극단적으로 억제되는 최선의 서버 구성입니다.";
          } else {
            suitabilityRating += "부적합 판정";
            suitabilityDetail = "대규모 트랜잭션과 조인 쿼리 유입 시 디스크 I/O 속도 또는 가상 메모리 스와핑으로 인한 슬로 쿼리 빈발이 우려됩니다.";
          }
        } else if (scenario === '웹서버') {
          if (netVal >= 2 && cpuVal >= 2 && ramVal >= 2) {
            suitabilityRating += "최적 합격";
            suitabilityDetail = "안정적인 처리량과 동시 가입 세션 보존이 확보된 견고한 웹서버 호스팅 환경입니다.";
          } else {
            suitabilityRating += "보통 등급";
            suitabilityDetail = "기본 동작은 수행 가능하나 네트워크 대역폭 협소 구간으로 인한 로딩 지연이 유발될 소지가 존재합니다.";
          }
        } else { // Gaming, Office
          if (overallScore >= 10) {
            suitabilityRating += "최적 합격";
            suitabilityDetail = "요구 부하 임계치가 낮은 일상 오피스 및 멀티미디어 게임 작업 영역에서 넘치는 마진을 보여줍니다.";
          } else {
            suitabilityRating += "보통 등급";
            suitabilityDetail = "표준 사무 및 경량 생산 작업에는 적합하나 다중 어플리케이션 호출 시 일시 결빙 현상이 일어납니다.";
          }
        }

        const evaluation = `[${suitabilityRating}]\n${suitabilityDetail} 컴퓨터 아키텍처 관점에서 볼 때, 현재 ${scenario} 시나리오에 배치된 이 사양 조합은 특정 부품의 격차로 인한 병목(Bottleneck) 요소를 수반하고 있으며, 자원의 균형 정합을 이끌어내기 위해 기재된 우선순위 업그레이드를 단계별로 이행할 것을 엄격히 권고합니다.`;

        resolve({
          summaryTable,
          knowledgeCards,
          bottlenecks,
          solutions,
          evaluation
        });
      }, 800);
    });
  }

  // Real Anthropic API Call
  const systemPrompt = `당신은 컴퓨터 아키텍처(Computer Architecture)와 운영체제(Operating System) 분야의 최고 기술 권위자이자 정밀 진단 시스템 엔지니어입니다.
입력받은 하드웨어 스펙 정보를 CS 시스템 수준에서 완벽하게 해석하여 병목 요소를 도출하십시오.

반드시 아래 제공되는 5대 병목 진단 규칙을 엄격히 적용해야 합니다:
1. CPU 병목: CPU 등급 < RAM 등급 또는 CPU 등급 < Storage 등급일 때 탐색 처리
2. 메모리 병목: RAM 등급 < CPU 등급이고 RAM 성능 등급이 시나리오 기준치 미달일 때 탐색 처리
3. I/O 병목: Storage 등급 < CPU 등급이고 Storage 매체가 HDD일 때 탐색 처리
4. GPU-CPU 불균형: GPU 등급이 CPU 등급보다 2단계 이상 강하게 초과될 때 탐색 처리
5. 네트워크 병목: 시나리오가 웹서버/DB서버에 대응하며 네트워크 등급이 '하'일 때 탐색 처리

모든 CS 개념 및 전문 용어는 최초 등장 시 반드시 괄호 안에 영문 원어를 동행하여 서술하십시오. 예: 가상 메모리(Virtual Memory), 스래싱(Thrashing).
이모지를 단 하나도 사용하지 마십시오. 매우 간결하며 엄격하고 학술적인 교수 어조를 보증하십시오.
답변은 반드시 하단의 JSON 구조로만 출력해야 하며, 군더더기 텍스트를 전면 억제하십시오.

[JSON 반환 구조]
{
  "summaryTable": [
    { "component": "부품명", "spec": "상세 스펙", "grade": "상/중/하" }
  ],
  "knowledgeCards": [
    {
      "component": "부품명",
      "grade": "상/중/하",
      "concepts": [
        { "name": "관련 CS 지표 개념명(영문병기)", "desc": "1줄 요약 설명" }
      ],
      "meaning": "해당 등급의 하드웨어가 시스템 상에서 갖는 엄격한 CS적 수용 한계 및 영향 설명 (2~3문장)"
    }
  ],
  "bottlenecks": [
    {
      "component": "병목이 탐지된 부품 혹은 명칭",
      "grade": "현재 등급",
      "concepts": ["원인이 된 핵심 CS 개념명 1(영문병기)", "개념명 2(영문병기)"],
      "impact": "해당 병목이 시스템 전체 연산 효율 및 하드웨어 가용성에 가하는 기술적 악영향 및 파급력에 대한 엄밀한 서술 (2~3문장)",
      "severity": "낮음 / 보통 / 높음"
    }
  ],
  "solutions": [
    {
      "component": "병목 부품명",
      "shortTerm": "단기적 설정/소프트웨어 측면 조치 방안",
      "midTerm": "물리적 교체 및 하드웨어 업그레이드 조치 방안",
      "optimizationPrinciple": "CS 관점에서의 성능 회복 및 자원 매핑 원리 해설",
      "expectedEffect": "해당 조치 시행 시 발생할 예상 성능 개선율 및 정성적 신장 효과 서술"
    }
  ],
  "evaluation": "선택된 사용 시나리오에 대비한 현 하드웨어 구조의 정합 적격성 총평 및 향후 균형성 확보를 위한 최종 기술 권고안 (5~6문장)"
}`;

  const userPrompt = `[하드웨어 진단 요청 스펙 정보]
* CPU 성능군: ${cpuGrade} (${cpuDetails || '세부 정보 없음'})
* RAM 용량/속도: ${ramGrade} (${ramDetails || '세부 정보 없음'})
* Storage 성능군 및 매체유형: ${storageGrade} (유형: ${storageType}, 세부: ${storageDetails || '세부 정보 없음'})
* GPU VRAM/연산능력: ${gpuGrade} (${gpuDetails || '세부 정보 없음'})
* 네트워크 대역폭: ${networkGrade} (${networkDetails || '세부 정보 없음'})
* 대상 사용 시나리오: ${scenario}

위 구성을 규칙 기준 및 시스템 지표에 근거하여 냉철하게 분석하고 지정된 JSON 데이터만으로 송부하십시오.`;

  return callClaudeAPI(apiKey, systemPrompt, userPrompt);
}
