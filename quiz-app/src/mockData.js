export const CS_CURRICULUM = {
  "운영체제": {
    "초급": [
      {
        "id": "os_beg_1",
        "concept": "프로세스와 스레드",
        "definition": "프로세스는 운영체제로부터 자원을 할당받는 작업의 단위이며, 스레드는 프로세스가 할당받은 자원을 이용하는 실행의 흐름 단위입니다.",
        "principle": "1. 운영체제는 프로그램 실행 시 독립된 메모리 영역(Code, Data, Stack, Heap)을 할당하여 프로세스를 생성합니다.\n2. 프로세스 내부에서 스레드가 생성되면, 이 스레드들은 프로세스의 Stack 영역만 독점하고 Code, Data, Heap 영역은 상호 공유합니다.\n3. 프로세스는 다른 프로세스의 메모리에 직접 접근할 수 없으나, 동일 프로세스 내 스레드들은 자원을 공유하므로 빠른 통신이 가능합니다.",
        "example": "```javascript\n// 프로세스와 스레드의 개념적 비유\n// 프로세스: 하나의 공장 (독립된 부지와 설비를 가짐)\n// 스레드: 공장 내부의 일꾼들 (동일한 부지와 도구를 공유하며 협업)\n\n// 웹 브라우저가 프로세스라면,\n// 웹 브라우저 내의 각각의 탭이나 다운로더는 스레드에 대응됩니다.\n```",
        "related": "자료구조의 Stack과 Heap 구조, 컨텍스트 스위칭(Context Switching), 프로세스 간 통신(IPC)"
      },
      {
        "id": "os_beg_2",
        "concept": "메모리 계층 구조",
        "definition": "메모리 계층 구조는 처리 속도가 빠르고 단가가 높은 저장 장치를 상위에 두고, 속도가 느리고 단가가 낮은 저장 장치를 하위에 배치하여 효율성을 극대화하는 설계 방식입니다.",
        "principle": "1. CPU 내부의 레지스터가 가장 빠르고, 그 다음으로 캐시 메모리(L1, L2, L3), 메인 메모리(RAM), 보조기억장치(SSD/HDD) 순으로 구성됩니다.\n2. CPU는 필요한 데이터가 있으면 가장 상위의 레지스터부터 하위로 내려가며 탐색합니다.\n3. 참조 국한성(Locality of Reference) 원리에 의해 자주 사용되는 데이터가 상위 캐시나 RAM에 적재되어 전체적인 연산 속도가 개선됩니다.",
        "example": "```\n[ CPU ]\n   |--- 1. 레지스터 (최고속, 최소용량)\n   |--- 2. 캐시 메모리 (고속, 소용량)\n   |--- 3. 메인 메모리 / RAM (중속, 중용량)\n   |--- 4. 보조기억장치 / SSD (저속, 대용량)\n```",
        "related": "캐시 히트(Cache Hit)와 캐시 미스(Cache Miss), 시간적/공간적 지역성, 가상 메모리"
      }
    ],
    "중급": [
      {
        "id": "os_int_1",
        "concept": "CPU 스케줄링",
        "definition": "CPU 스케줄링은 다중 프로그래밍 운영체제에서 CPU를 사용할 수 있는 프로세스를 선택하여 한정된 CPU 자원을 효율적으로 배분하는 메커니즘입니다.",
        "principle": "1. 준비 큐(Ready Queue)에 있는 프로세스들을 스케줄링 알고리즘에 따라 정렬합니다.\n2. 비선점(Non-preemptive) 방식은 한 프로세스가 CPU를 점유하면 자발적으로 반환할 때까지 독점합니다 (예: FCFS, SJF).\n3. 선점(Preemptive) 방식은 우선순위가 높거나 할당된 시간(Time Slice)이 만료된 프로세스로부터 CPU를 강제로 회수합니다 (예: Round Robin, SRTF).",
        "example": "```\nRound Robin 스케줄링 예시 (Time Quantum = 2ms)\n준비 큐: P1(남은시간 5ms) -> P2(남은시간 2ms)\n\n[0ms ~ 2ms] P1 실행 (남은시간 3ms)\n[2ms ~ 4ms] P2 실행 (완료)\n[4ms ~ 6ms] P1 실행 (남은시간 1ms)\n```",
        "related": "컨텍스트 스위칭 오버헤드, 기아 현상(Starvation), 다단계 피드백 큐(MLFQ)"
      },
      {
        "id": "os_int_2",
        "concept": "교착 상태 (Deadlock)",
        "definition": "교착 상태는 두 개 이상의 프로세스가 서로 상대방이 가진 자원을 대기하면서 실행이 영구적으로 중단되는 현상입니다.",
        "principle": "1. 교착 상태는 상호 배제(Mutual Exclusion), 점유 대기(Hold and Wait), 비선점(No Preemption), 순환 대기(Circular Wait)의 4가지 조건이 동시에 충족될 때 발생합니다.\n2. 해결법으로는 교착 상태를 예방(Prevention), 회피(Avoidance - 예: 은행원 알고리즘), 검출 및 회복(Detection & Recovery)하는 방법이 존재합니다.",
        "example": "```java\n// 교착 상태 유발 자바 코드 예시\nclass DeadlockExample {\n    private final Object resourceA = new Object();\n    private final Object resourceB = new Object();\n\n    public void thread1() {\n        synchronized(resourceA) {\n            // Resource A 점유 완료\n            synchronized(resourceB) {\n                // Resource B 점유 시도\n            }\n        }\n    }\n\n    public void thread2() {\n        synchronized(resourceB) {\n            // Resource B 점유 완료\n            synchronized(resourceA) {\n                // Resource A 점유 시도\n            }\n        }\n    }\n}\n```",
        "related": "은행원 알고리즘(Banker's Algorithm), 뮤텍스와 세마포어, 식사하는 철학자 문제"
      }
    ],
    "고급": [
      {
        "id": "os_adv_1",
        "concept": "가상 메모리 및 페이지 교체 알고리즘",
        "definition": "가상 메모리는 실제 물리 메모리보다 큰 프로그램을 실행하기 위해 물리 메모리와 보조기억장치를 병합하여 논리적 주소 공간을 제공하는 기법입니다.",
        "principle": "1. 프로세스의 논리적 주소는 고정된 크기의 페이지(Page)로 분할되고, 물리 메모리는 프레임(Frame)으로 분할됩니다.\n2. 페이지 테이블(Page Table)을 통해 가상 주소가 물리 주소로 매핑되며, MMU가 이 연산을 지원합니다.\n3. 물리 메모리가 가득 차서 새로운 페이지를 적재해야 할 때, 페이지 교체 알고리즘(LRU, LFU, FIFO 등)을 가동하여 특정 페이지를 디스크로 내보내고(Page Out) 새 페이지를 들여옵니다(Page In).",
        "example": "```\nLRU (Least Recently Used) 알고리즘 작동 흐름\n메모리 프레임 크기: 3\n요청 페이지 스트림: 1, 2, 3, 4, 1, 2\n\n[요청 1] -> [1] (Page Fault)\n[요청 2] -> [1, 2] (Page Fault)\n[요청 3] -> [1, 2, 3] (Page Fault)\n[요청 4] -> [4, 2, 3] (Page Fault, 1이 가장 오래전 참조되어 교체)\n[요청 1] -> [4, 1, 3] (Page Fault, 2가 가장 오래전 참조되어 교체)\n```",
        "related": "TLB(Translation Lookaside Buffer), 스래싱(Thrashing), 요구 페이징(Demand Paging)"
      }
    ]
  },
  "네트워크": {
    "초급": [
      {
        "id": "net_beg_1",
        "concept": "IP 주소와 DNS",
        "definition": "IP 주소는 컴퓨터 네트워크 상의 장치들이 서로를 식별하고 통신하기 위해 부여받은 고유 번호이며, DNS는 문자로 구성된 도메인 이름을 숫자로 된 IP 주소로 변환하는 시스템입니다.",
        "principle": "1. 인터넷에 연결된 기기는 고유한 논리적 주소인 IPv4(32비트) 또는 IPv6(128비트) 주소를 할당받습니다.\n2. 사용자가 웹 브라우저에 도메인(예: google.com)을 입력하면, 시스템은 DNS 서버에 쿼리를 송신합니다.\n3. DNS 서버는 도메인에 연결된 IP 주소를 찾아 반환하고, 브라우저는 해당 IP 주소로 실제 네트워크 요청을 개시합니다.",
        "example": "```javascript\n// DNS 해석 메커니즘의 추상화\nconst dnsLookup = (domain) => {\n  const dnsRegistry = {\n    \"google.com\": \"142.250.190.46\",\n    \"github.com\": \"140.82.112.4\"\n  };\n  return dnsRegistry[domain] || \"Domain not found\";\n};\n\nconsole.log(dnsLookup(\"google.com\")); // 출력: 142.250.190.46\n```",
        "related": "OSI 7계층의 애플리케이션 계층, DNS 캐싱, Hosts 파일"
      }
    ],
    "중급": [
      {
        "id": "net_int_1",
        "concept": "TCP 3-Way Handshake",
        "definition": "TCP 3-Way Handshake는 TCP 프로토콜을 사용하는 두 장치 간에 신뢰성 있는 세션을 수립하기 위해 3단계에 걸쳐 통신 연결을 설정하는 프로세스입니다.",
        "principle": "1. 1단계 (SYN): 클라이언트가 서버에 연결을 요청하기 위해 임의의 시퀀스 번호(A)를 담은 SYN 패킷을 전송합니다.\n2. 2단계 (SYN-ACK): 서버는 요청을 수락하며, 클라이언트의 시퀀스 번호에 1을 더한 승인 번호(A+1)와 자신의 시퀀스 번호(B)를 담은 SYN-ACK 패킷을 반환합니다.\n3. 3단계 (ACK): 클라이언트는 서버에 승인 번호(B+1)가 포함된 ACK 패킷을 전송하여 연결을 완료하고 통신을 시작합니다.",
        "example": "```\n[클라이언트]                     [서버]\n    |      --- SYN(Seq=A) --->     |\n    |    <--- SYN-ACK(Seq=B,       |\n    |         Ack=A+1) ---         |\n    |      --- ACK(Ack=B+1) --->   |\n    |                              | (연결 수립 - ESTABLISHED)\n```",
        "related": "TCP 4-Way Handshake, 세그먼트 헤더 구조, TCP 흐름 제어 및 혼잡 제어"
      }
    ],
    "고급": [
      {
        "id": "net_adv_1",
        "concept": "HTTPS와 SSL/TLS 핸드셰이크",
        "definition": "HTTPS는 HTTP에 SSL/TLS 프로토콜을 얹어 웹 통신 데이터의 대칭 키/공개 키 기반 암호화를 수행하여 보안성을 보장하는 통신 기술입니다.",
        "principle": "1. 클라이언트와 서버가 서로 지원하는 암호화 사양을 교환하는 Client Hello 및 Server Hello 단계를 거칩니다.\n2. 서버는 신뢰성 있는 CA가 서명한 공개키가 담긴 인증서를 클라이언트에 전송합니다.\n3. 클라이언트는 CA 공개키로 인증서를 검증한 후, 대칭 키(Premaster Secret)를 임의로 생성하여 서버의 공개키로 암호화해 전송합니다.\n4. 서버는 자신의 개인키로 대칭 키를 복호화하며, 이후부터는 이 대칭 키로 실제 데이터를 암호화하여 통신합니다.",
        "example": "```\n[Client]                                    [Server]\n   |  --- 1. Client Hello (암호화 방식 제안) -->   |\n   |  <-- 2. Server Hello + 인증서 전송 --------   |\n   |  [인증서 검증 완료]                            |\n   |  --- 3. 대칭키 암호화 전송 (공개키 활용) --->   |\n   |  [대칭키 복호화 완료]                          |\n   |  <=== 4. 대칭키 기반 암호화 세션 가동 ======>  |\n```",
        "related": "대칭키와 비대칭키(공개키) 암호학, CA(Certificate Authority), 중간자 공격(MITM)"
      }
    ]
  },
  "자료구조": {
    "초급": [
      {
        "id": "ds_beg_1",
        "concept": "배열(Array)과 연결 리스트(Linked List)",
        "definition": "배열은 메모리의 연속적인 공간에 데이터를 순차적으로 저장하는 선형 구조이며, 연결 리스트는 노드가 데이터와 다음 노드의 포인터를 가지고 서로 연결되어 저장되는 선형 구조입니다.",
        "principle": "1. 배열은 데이터가 메모리에 연속하여 저장되므로 인덱스를 통한 조회(Random Access) 속도가 O(1)로 대단히 빠릅니다.\n2. 하지만 배열의 중간 삽입/삭제 시 원소들을 이동해야 하여 O(N)의 오버헤드가 발생하며, 정적 크기로 할당됩니다.\n3. 연결 리스트는 비연속적 공간에 위치하므로 인덱스 접근이 O(N)으로 느리나, 포인터 변경만으로 삽입/삭제가 수행되어 O(1)의 장점을 가집니다.",
        "example": "```javascript\n// 연결 리스트의 노드 클래스 정의\nclass Node {\n  constructor(data) {\n    this.data = data;\n    this.next = null;\n  }\n}\n\nconst nodeA = new Node(10);\nconst nodeB = new Node(20);\nnodeA.next = nodeB; // A에서 B로 물리적으로 비연속적인 메모리 연결 수립\n```",
        "related": "동적 배열(Dynamic Array), 이중 연결 리스트, 메모리 캐시 지역성"
      }
    ],
    "중급": [
      {
        "id": "ds_int_1",
        "concept": "스택(Stack)과 큐(Queue)",
        "definition": "스택은 한쪽 끝에서만 데이터를 넣고 뺄 수 있는 후입선출(LIFO) 방식의 구조이며, 큐는 한쪽 끝에서 데이터를 넣고 다른 쪽 끝에서 데이터를 빼는 선입선출(FIFO) 방식의 구조입니다.",
        "principle": "1. 스택은 가장 나중에 입력된 데이터가 먼저 출력되는 구조로, Push와 Pop 연산을 통해 자료가 추가/삭제됩니다.\n2. 큐는 가장 먼저 입력된 데이터가 가장 먼저 출력되는 구조로, Enqueue(삽입)와 Dequeue(삭제) 연산을 활용합니다.\n3. 두 자료구조 모두 기본 연산인 삽입과 삭제의 시간 복잡도는 O(1)입니다.",
        "example": "```javascript\n// 자바스크립트 배열을 이용한 스택 및 큐 구현 예시\nconst stack = [];\nstack.push(1); // push [1]\nstack.push(2); // push [1, 2]\nconst popped = stack.pop(); // pop -> 2 반환, 배열은 [1]\n\nconst queue = [];\nqueue.push(1); // enqueue [1]\nqueue.push(2); // enqueue [1, 2]\nconst dequeued = queue.shift(); // dequeue -> 1 반환, 배열은 [2]\n```",
        "related": "재귀 함수 호출 스택, 너비 우선 탐색(BFS)과 깊이 우선 탐색(DFS), 우선순위 큐"
      }
    ],
    "고급": [
      {
        "id": "ds_adv_1",
        "concept": "해시 테이블(Hash Table)과 충돌 해결 기법",
        "definition": "해시 테이블은 해시 함수를 사용하여 키(Key)를 해시값(Index)으로 변환하고, 해당 인덱스에 값(Value)을 매핑하여 O(1) 수준으로 빠르게 탐색하는 자료구조입니다.",
        "principle": "1. 해시 함수를 통해 임의의 키가 고정 크기 정수로 계산됩니다.\n2. 해시 결과값의 중복으로 두 개 이상의 키가 동일한 버킷 위치에 대응될 때 해시 충돌(Hash Collision)이 일어납니다.\n3. 체이닝(Chaining) 기법은 충돌 시 링크드 리스트 또는 자가 균형 이진 탐색 트리를 연결하여 노드를 덧붙여 나갑니다.\n4. 개방 주소법(Open Addressing) 기법은 충돌 시 빈 공간을 탐색하여 삽입하며, 탐색 방식으로 선형 조사(Linear Probing), 제곱 조사(Quadratic Probing), 이중 해싱(Double Hashing) 등이 쓰입니다.",
        "example": "```javascript\n// 해시 체이닝 기법의 구조적 모델링\nclass HashTableChaining {\n  constructor(size = 10) {\n    this.buckets = Array(size).fill(null).map(() => []);\n  }\n\n  hash(key) {\n    let hashVal = 0;\n    for (let i = 0; i < key.length; i++) {\n      hashVal += key.charCodeAt(i);\n    }\n    return hashVal % this.buckets.length;\n  }\n\n  set(key, value) {\n    const index = this.hash(key);\n    const bucket = this.buckets[index];\n    const found = bucket.find(item => item[0] === key);\n    if (found) {\n      found[1] = value;\n    } else {\n      bucket.push([key, value]); // 충돌 시 버킷 내 배열에 추가(체이닝)\n    }\n  }\n}\n```",
        "related": "해시 함수 설계 조건, 자바스크립트 Map 객체 원리, 로드 팩터(Load Factor)"
      }
    ]
  },
  "데이터베이스": {
    "초급": [
      {
        "id": "db_beg_1",
        "concept": "관계형 데이터베이스(RDBMS)와 SQL",
        "definition": "관계형 데이터베이스는 데이터를 행(Row)과 열(Column)로 구성된 2차원 표 형식으로 관리하고 테이블 간 관계를 명시하는 시스템이며, SQL은 이를 조회하고 관리하기 위한 표준 질의어입니다.",
        "principle": "1. 데이터는 명확하게 정의된 테이블 구조(Schema)에 입각하여 삽입됩니다.\n2. 테이블들은 고유 식별자인 기본 키(Primary Key)와 다른 테이블을 연결하는 외래 키(Foreign Key)에 의해 관계를 맺습니다.\n3. 중복 저장을 방지하기 위해 데이터베이스 정규화(Normalization) 작업을 수행합니다.",
        "example": "```sql\n-- 관계형 데이터베이스 테이블 생성 및 조인 예시\nCREATE TABLE Users (\n    id INT PRIMARY KEY,\n    name VARCHAR(50)\n);\n\nCREATE TABLE Orders (\n    order_id INT PRIMARY KEY,\n    user_id INT,\n    amount DECIMAL(10,2),\n    FOREIGN KEY (user_id) REFERENCES Users(id)\n);\n\n-- 두 테이블을 결합하는 SQL 쿼리\nSELECT Users.name, Orders.amount\nFROM Users\nJOIN Orders ON Users.id = Orders.user_id;\n```",
        "related": "데이터베이스 정규화(1NF ~ 3NF), NoSQL과의 차이, 기본키와 인덱스"
      }
    ],
    "중급": [
      {
        "id": "db_int_1",
        "concept": "트랜잭션과 ACID 속성",
        "definition": "트랜잭션은 데이터베이스의 상태를 변화시키는 하나의 논리적인 작업 단위를 의미하며, 안전성을 보장하기 위해 4가지 ACID 속성을 준수해야 합니다.",
        "principle": "1. 원자성 (Atomicity): 트랜잭션의 작업이 전부 반영되거나, 아니면 전혀 반영되지 않아야 합니다 (All or Nothing).\n2. 일관성 (Consistency): 트랜잭션 완료 후 데이터베이스는 사전에 정해진 규칙(제약 조건 등)을 모두 준수해야 합니다.\n3. 격리성 (Isolation): 둘 이상의 트랜잭션이 동시 실행될 때, 서로의 연산에 끼어들지 못해야 합니다.\n4. 지속성 (Durability): 성공적으로 완료된 트랜잭션의 결과는 시스템 장애가 발생하더라도 영구 보존되어야 합니다.",
        "example": "```sql\n-- 계좌 이체 트랜잭션 구조 예시\nSTART TRANSACTION;\n\nUPDATE Accounts SET balance = balance - 5000 WHERE id = 1;\nUPDATE Accounts SET balance = balance + 5000 WHERE id = 2;\n\n-- 만약 이 과정에서 예외가 발생하면 ROLLBACK 실행\n-- 정상 완료 시점에만 데이터베이스에 변경 사항 확정 반영\nCOMMIT;\n```",
        "related": "트랜잭션 격리 수준(Isolation Level), 교착 상태(Deadlock) 제어, 데이터베이스 락"
      }
    ],
    "고급": [
      {
        "id": "db_adv_1",
        "concept": "데이터베이스 인덱스와 B-Tree 구조",
        "definition": "데이터베이스 인덱스는 테이블의 레코드 검색 속도를 대폭 증가시키기 위해 데이터의 열 주소를 미리 정렬해 둔 검색 보조 구조입니다.",
        "principle": "1. 인덱스가 없으면 조건에 맞는 데이터를 찾기 위해 테이블의 모든 행을 순회하는 풀 테이블 스캔(Full Table Scan)을 거쳐 O(N)의 시간이 걸립니다.\n2. 인덱스는 주로 B-Tree 또는 B+Tree 구조로 구축되며, 루트 노드부터 단말 노드까지 자식 노드의 포인터를 타고 내려가면서 이진 탐색과 같은 논리로 작동하여 탐색 속도를 O(log N)으로 단축합니다.\n3. 다만 인덱스가 지정된 컬럼에 CUD(Insert, Update, Delete)가 대량 발생할 경우, 인덱스 트리 재배치 및 분할 작업으로 인해 성능 오버헤드가 동반됩니다.",
        "example": "```\nB-Tree 인덱스 탐색 원리\n                          [ 50 ]\n                         /      \\\n                      [ 25 ]   [ 75 ]\n                     /     \\   /     \\\n                    [10]  [30][60]  [90]\n                    \n* 60을 검색할 경우:\n1. Root 노드(50) 확인 -> 60은 50보다 크므로 우측 자식으로 이동\n2. 우측 자식(75) 확인 -> 60은 75보다 작으므로 좌측 자식으로 이동\n3. [60] 노드 도달 (단 3단계 탐색으로 데이터 식별 성공)\n```",
        "related": "클러스터드 인덱스와 논-클러스터드 인덱스, 복합 인덱스 설계 원리, 실행 계획(Execution Plan)"
      }
    ]
  },
  "알고리즘": {
    "초급": [
      {
        "id": "algo_beg_1",
        "concept": "시간 복잡도와 Big-O 표기법",
        "definition": "Big-O 표기법은 입력값의 크기(N) 증가에 따라 알고리즘이 완료되는 데 소요되는 연산 횟수의 상한선(수행 시간)을 수학적으로 나타내는 방법입니다.",
        "principle": "1. 시간 복잡도는 가장 지배적인 영향력을 가지는 최고차항만 남기고 상수 계수와 하위 항들을 생략하여 최악의 시나리오 성능을 계산합니다.\n2. 가장 빠른 속도인 O(1)부터 O(log N), O(N), O(N log N), O(N^2), O(2^N) 순으로 효율이 떨어집니다.\n3. 이중 포문을 돌아 전체 데이터를 완전 탐색하는 코드는 보편적으로 O(N^2)의 효율을 지닙니다.",
        "example": "```javascript\n// 시간 복잡도 예시\nfunction printElements(arr) {\n  // 1. O(1) 연산\n  console.log(\"첫번째 원소:\", arr[0]);\n\n  // 2. O(N) 연산\n  for (let i = 0; i < arr.length; i++) {\n    console.log(arr[i]);\n  }\n}\n```",
        "related": "공간 복잡도, 최악/최선/평균 분석, 분할 상환 분석"
      }
    ],
    "중급": [
      {
        "id": "algo_int_1",
        "concept": "정렬 알고리즘 비교",
        "definition": "정렬 알고리즘은 무작위로 구성된 배열 내의 원소들을 오름차순 또는 내림차순의 논리적인 순서대로 재배치하는 로직입니다.",
        "principle": "1. 버블/삽입/선택 정렬은 구현이 직관적이나 인접 노드 루프에 의존하므로 O(N^2)의 느린 속도를 보입니다.\n2. 퀵/병합 정렬은 데이터를 더 작은 단위로 쪼개어 해결한 후 합치는 분할 정복(Divide and Conquer) 전략을 차용하여 O(N log N)의 월등한 성능을 자랑합니다.\n3. 병합 정렬은 추가 메모리가 필요하나 최악의 케이스에도 O(N log N)을 보장하며, 퀵 정렬은 추가 메모리가 거의 들지 않으나 기준점(Pivot) 설정 실패 시 최악 O(N^2)까지 급락할 수 있습니다.",
        "example": "```javascript\n// 자바스크립트로 구현하는 합병(Merge) 정렬 쪼개기 단계\nfunction mergeSort(arr) {\n  if (arr.length <= 1) return arr;\n  const mid = Math.floor(arr.length / 2);\n  const left = arr.slice(0, mid);\n  const right = arr.slice(mid);\n\n  return merge(mergeSort(left), mergeSort(right)); // 분할 정복\n}\n```",
        "related": "안정 정렬(Stable Sort)과 불안정 정렬, 제자리 정렬(In-place Sort), 자바스크립트 Array.prototype.sort() 원리"
      }
    ],
    "고급": [
      {
        "id": "algo_adv_1",
        "concept": "동적 계획법 (Dynamic Programming)",
        "definition": "동적 계획법은 하나의 큰 문제를 더 작은 부분 문제들로 쪼갠 뒤, 부분 문제들의 해결값을 메모리에 임시 저장하여 중복 계산을 생략하고 효율적으로 최종 문제를 푸는 설계 기법입니다.",
        "principle": "1. 동적 계획법은 부분 반복 문제(Overlapping Subproblems) 구조와 최적 부분 구조(Optimal Substructure) 요건을 갖춘 과제에 도입할 수 있습니다.\n2. 탑다운(Top-down) 방식은 재귀 함수를 응용하면서 연산 결과를 캐싱하는 메모이제이션(Memoization)을 핵심으로 취합니다.\n3. 바텀업(Bottom-up) 방식은 반복문을 활용하여 가장 아래 단계의 작은 문제부터 해결 결과를 테이블에 채워나가는 타뷸레이션(Tabulation)을 주 전략으로 씁니다.",
        "example": "```javascript\n// 피보나치 수열을 바텀업 DP로 구현하여 연산 횟수를 O(2^N)에서 O(N)으로 개선하는 기법\nfunction fibonacciDP(n) {\n  if (n <= 1) return n;\n  const dp = new Array(n + 1);\n  dp[0] = 0;\n  dp[1] = 1;\n\n  for (let i = 2; i <= n; i++) {\n    dp[i] = dp[i - 1] + dp[i - 2]; // 이전 계산 결과를 바로 재사용\n  }\n  return dp[n];\n}\n```",
        "related": "분할 정복과 DP의 차이점, 배낭 문제(Knapsack Problem), 최장 공통 부분 수열(LCS)"
      }
    ]
  },
  "기타": {
    "초급": [
      {
        "id": "etc_beg_1",
        "concept": "객체 지향 프로그래밍 4대 특징",
        "definition": "객체 지향 프로그래밍(OOP)은 컴퓨터 프로그램을 독립된 단위인 '객체'들의 모임으로 파악하고 이들의 상호작용으로 구현하는 방식이며, 캡슐화, 상속, 다형성, 추상화의 4가지 주요 특성을 이룹니다.",
        "principle": "1. 캡슐화(Encapsulation): 데이터와 기능을 외부로부터 은폐하고 보호하기 위해 클래스로 묶어 정보 은닉을 실현합니다.\n2. 추상화(Abstraction): 복잡한 내부 동작을 축소하고 핵심적인 명세만을 골라 외부에 간단히 노출합니다.\n3. 상속(Inheritance): 이미 정의된 부모 클래스의 기능을 이어받아 자식 클래스에서 재사용하고 기능을 증설합니다.\n4. 다형성(Polymorphism): 동일한 인터페이스나 상속 관계 하에서 각각의 객체가 자기 고유의 메서드(오버라이딩 등)로 다르게 반응하는 성질입니다.",
        "example": "```javascript\n// OOP의 다형성 예시\nclass Animal {\n  makeSound() { console.log(\"소리를 냅니다.\"); }\n}\nclass Dog extends Animal {\n  makeSound() { console.log(\"멍멍!\"); } // 오버라이딩\n}\nclass Cat extends Animal {\n  makeSound() { console.log(\"야옹~\"); } // 오버라이딩\n}\n```",
        "related": "SOLID 설계 원칙, 컴포지션(Composition)과 상속, 객체지향 vs 절차지향"
      }
    ],
    "중급": [
      {
        "id": "etc_int_1",
        "concept": "디자인 패턴 (MVC와 싱글톤)",
        "definition": "디자인 패턴은 소프트웨어 설계 과정에서 누차 마주치는 전형적인 구조적 난제들을 해결하기 위해 체계화해 둔 모범 설계 템플릿입니다.",
        "principle": "1. 싱글톤(Singleton) 패턴은 프로세스 내에 특정 클래스의 인스턴스를 단 하나만 생성하고 이를 전역적으로 공유하여 자원 낭비를 억제합니다.\n2. MVC 패턴은 구조의 유지보수성을 극대화하기 위해 역할을 모델(Model - 데이터), 뷰(View - 사용자 인터페이스), 컨트롤러(Controller - 비즈니스 로직)의 세 독립된 계층으로 격리하는 기법입니다.",
        "example": "```javascript\n// 자바스크립트 클로저를 활용한 싱글톤 패턴 구현\nconst Singleton = (() => {\n  let instance;\n  function createInstance() {\n    return { id: Math.random(), name: \"Global Instance\" };\n  }\n  return {\n    getInstance: () => {\n      if (!instance) {\n        instance = createInstance();\n      }\n      return instance;\n    }\n  };\n})();\n\nconst instanceA = Singleton.getInstance();\nconst instanceB = Singleton.getInstance();\nconsole.log(instanceA === instanceB); // 출력: true (단 하나의 인스턴스만 공유)\n```",
        "related": "팩토리 패턴, 관찰자(Observer) 패턴, 아키텍처 패턴의 다양성"
      }
    ],
    "고급": [
      {
        "id": "etc_adv_1",
        "concept": "가비지 컬렉션 (Garbage Collection) 작동 원리",
        "definition": "가비지 컬렉션은 런타임 엔진이 애플리케이션에 할당된 힙 영역의 자동 메모리 관리를 수행하기 위해 쓸모 없어진 메모리 영역을 식별하여 폐기 처리하는 백그라운드 엔진입니다.",
        "principle": "1. 자바스크립트의 V8 엔진이나 자바의 JVM은 더 이상 참조되지 않는(Unreachable) 주소 데이터를 가비지(Garbage)로 규정합니다.\n2. 레퍼런스 카운팅(Reference Counting) 기법은 해당 메모리 블록을 참조하는 포인터 개수를 기록하다 0이 되면 할당을 해제하나 순환 참조 시 누수가 발생합니다.\n3. 표시 및 제거(Mark-and-Sweep) 기법은 루트 객체(전역 컨텍스트)부터 시작해 도달할 수 있는 모든 노드들을 마크한 뒤, 마크가 부여되지 않은 비도달 메모리를 힙 환경에서 완전히 정리합니다.",
        "example": "```javascript\n// 가비지 컬렉션 시각화 시나리오\nlet user = { name: \"John\" }; // { name: \"John\" } 객체가 메모리에 할당되고 user 변수가 참조함\nuser = null; // user 참조를 제거하여 { name: \"John\" } 객체는 Unreachable 메모리가 됨\n// 차후 Mark-and-Sweep 가비지 컬렉터 스윕 단계에서 자동 해제됨\n```",
        "related": "세대별 가비지 컬렉션(Generational GC), 힙 누수(Memory Leak), 가비지 컬렉션 일시 정지(Stop-The-World)"
      }
    ]
  }
};

export const QUIZ_BANK = [
  // OS 초급
  {
    "id": "q_os_beg_1",
    "topic": "운영체제",
    "level": "초급",
    "type": "multiple",
    "question": "다음 중 프로세스와 스레드의 관계에 대한 설명으로 올바르지 않은 것은 무엇입니까?",
    "options": [
      "A) 프로세스는 최소 하나 이상의 스레드를 소유한다.",
      "B) 프로세스는 다른 프로세스의 메모리에 직접적인 방식으로 침투하여 읽고 쓸 수 있다.",
      "C) 스레드는 소속된 프로세스의 Heap 메모리를 타 스레드들과 상호 공유한다.",
      "D) 스레드는 독자적인 Stack 메모리 공간을 소유하여 실행 흐름을 통제한다."
    ],
    "answer": "B",
    "explanation": "프로세스는 운영체제로부터 철저하게 격리된 고유의 주소 공간을 제공받으므로, 타 프로세스의 메모리에 절대 직접적으로 접근할 수 없습니다. 프로세스 간 데이터 통신을 하려면 IPC(Inter-Process Communication) 기법을 우회적으로 활용해야 합니다.",
    "supplementary": "프로세스는 시스템 메모리에 개별적인 코드, 데이터, 힙, 스택을 온전히 수여받습니다. 반면 스레드는 생성 비용이 현저하게 저렴하며 소속 프로세스의 데이터, 코드, 힙 영역을 같이 참조하여 동작합니다.",
    "keyword": "프로세스 자원 격리"
  },
  {
    "id": "q_os_beg_2",
    "topic": "운영체제",
    "level": "초급",
    "type": "ox",
    "question": "동일 프로세스 안의 모든 스레드들은 프로세스의 Stack 영역을 함께 공유하여 사용한다.",
    "options": [
      "A) O (그렇다)",
      "B) X (아니다)",
      "C) 선택지 없음",
      "D) 선택지 없음"
    ],
    "answer": "B",
    "explanation": "스레드는 실행 흐름을 추적하고 처리하기 위해 각자 독립적인 스택(Stack) 공간을 지닙니다. 공유되는 자원은 힙(Heap), 데이터, 코드 영역입니다.",
    "supplementary": "스택은 실행 중인 함수 인자, 복귀 주소, 지역 변수 등이 적재되는 휘발성 구간으로 스레드 실행의 독립성을 지탱하는 경계 구역입니다.",
    "keyword": "스레드 독립적 스택"
  },
  
  // OS 중급
  {
    "id": "q_os_int_1",
    "topic": "운영체제",
    "level": "중급",
    "type": "multiple",
    "question": "다음 중 데드락(교착 상태)의 발생 필수 조건 4가지에 해당하지 않는 설명은 무엇입니까?",
    "options": [
      "A) 상호 배제 (Mutual Exclusion): 자원은 한번에 한 프로세스만 선점하여 이용 가능하다.",
      "B) 점유 대기 (Hold and Wait): 자원을 취득한 상태에서 다른 자원을 취득하기 위해 무한 대기한다.",
      "C) 선점 (Preemption): 운영체제가 다른 프로세스의 자원을 강제로 뺏을 수 있는 조건이다.",
      "D) 순환 대기 (Circular Wait): 대기 프로세스들이 환형 구조를 이뤄 앞의 프로세스를 기다린다."
    ],
    "answer": "C",
    "explanation": "교착 상태 조건 중 하나는 '비선점(No Preemption)'입니다. 즉, 프로세스가 점유한 자원은 해당 프로세스가 자발적으로 반납할 때까지 중간에 강제로 탈취당하지 않아야 합니다. 강제로 빼앗을 수 있는 환경(선점)에서는 교착 상태가 성립하지 않습니다.",
    "supplementary": "데드락은 이 4가지 원인이 전부 성립해야만 실현됩니다. 이 중 단 하나의 조항이라도 억제할 수 있다면 데드락 상태는 안전하게 격파됩니다.",
    "keyword": "비선점 자원 관리"
  },
  {
    "id": "q_os_int_2",
    "topic": "운영체제",
    "level": "중급",
    "type": "multiple",
    "question": "CPU 스케줄링 중 선점(Preemptive) 방식에 대응하는 스케줄링 모델은 무엇입니까?",
    "options": [
      "A) FCFS (First-Come, First-Served)",
      "B) SJF (Shortest Job First)",
      "C) 우선순위 비선점형 스케줄링",
      "D) 라운드 로빈 (Round Robin)"
    ],
    "answer": "D",
    "explanation": "라운드 로빈 스케줄링은 지정된 타임 슬라이스(Time Quantum)가 만료되면 CPU 제어권을 다른 프로세스로 강제 이양하는 대표적인 선점 스케줄링 기법입니다.",
    "supplementary": "비선점 스케줄링은 CPU를 한 번 가져가면 프로세스가 입출력 블로킹에 직면하거나 완전 종료할 때까지 지배권을 유지하는 기법으로 응답성이 저하될 소지가 다분합니다.",
    "keyword": "선점형 스케줄링"
  },

  // OS 고급
  {
    "id": "q_os_adv_1",
    "topic": "운영체제",
    "level": "고급",
    "type": "multiple",
    "question": "가상 메모리 환경에서 물리 프레임에 적재되어 있던 특정 페이지를 제거하고 디스크의 가상 공간으로 옮기는 Page-Out 과정에서, 가장 과거에 사용되었던 대상을 희생양으로 규정하는 페이지 교체 모델은 무엇입니까?",
    "options": [
      "A) FIFO (First-In First-Out)",
      "B) LFU (Least Frequently Used)",
      "C) LRU (Least Recently Used)",
      "D) Optimal (최적 페이지 교체)"
    ],
    "answer": "C",
    "explanation": "LRU는 '가장 최근에 언급되지 않았던 대상'을 삭제 대상으로 낙점하는 알고리즘으로 시간 지역성 개념에 기초하여 합리적인 캐시 적중률을 도모합니다.",
    "supplementary": "LRU 구현을 위해서는 페이지 스택 구조나 참조 카운팅 카운터를 조율해 나가야 하므로 하드웨어 지원이 원활해야 지연 시간 증가를 회피할 수 있습니다.",
    "keyword": "LRU 페이지 교체"
  },

  // Network 초급
  {
    "id": "q_net_beg_1",
    "topic": "네트워크",
    "level": "초급",
    "type": "multiple",
    "question": "웹 브라우저 창에 도메인을 입력하여 목적 서버와 실제 소통하는 절차에서, 영문 사이트 주소를 숫자로 된 목적지 IP 주소로 전환해 주는 인프라 서버는 무엇입니까?",
    "options": [
      "A) DHCP 서버",
      "B) DNS 서버",
      "C) NAT 게이트웨이",
      "D) 프록시 서버"
    ],
    "answer": "B",
    "explanation": "DNS(Domain Name System) 서버는 도메인 이름을 실제 접근 가능한 숫자 포맷 IP 주소로 번역하여 전달하는 웹의 근본 이정표 역할을 담당합니다.",
    "supplementary": "도메인이 전송되면 가장 먼저 로컬 캐시, 그 후 호스트 파일, 최종적으로 로컬 DNS 서버 및 루트 서버에 이르는 계층적 조회를 거칩니다.",
    "keyword": "DNS 주소 확인"
  },

  // Network 중급
  {
    "id": "q_net_int_1",
    "topic": "네트워크",
    "level": "중급",
    "type": "multiple",
    "question": "TCP 연결 지향 세션 설정 중 SYN 패킷을 받은 목적지가 이에 대한 응답 승인 번호(Ack)와 신규 동기화 번호(Seq)를 실어 출발지에 동시 회답하는 3-Way Handshake의 두 번째 단계 명칭은 무엇입니까?",
    "options": [
      "A) SYN-ACK",
      "B) ACK-SYN",
      "C) RST-SYN",
      "D) FIN-ACK"
    ],
    "answer": "A",
    "explanation": "3-Way Handshake의 2단계는 클라이언트로부터 연결 신호(SYN)를 감지하고, 수용했음을 알림(ACK)과 동시에 서버 쪽에서도 포트를 매칭해 달라는 연결 제안(SYN)을 복합 송부하는 SYN-ACK 단계입니다.",
    "supplementary": "이 통신이 안전하게 마감되어야 상호 간 시퀀스 넘버가 동기화되며 신뢰도 높은 이중 스트림 데이터 소통 전선이 구축됩니다.",
    "keyword": "SYN-ACK 세션 매핑"
  },

  // Network 고급
  {
    "id": "q_net_adv_1",
    "topic": "네트워크",
    "level": "고급",
    "type": "multiple",
    "question": "HTTPS 연결 구축을 위한 SSL/TLS 1.2 핸드셰이크 단계에서, 클라이언트가 신뢰성을 검증한 인증서 정보를 기반으로 생성한 임시 난수 키(Premaster Secret)를 암호화하여 서버 측에 인계할 때 탑재하는 키 형태는 무엇입니까?",
    "options": [
      "A) 클라이언트 개인키",
      "B) 서버 제공 공개키",
      "C) 대칭 대용량 마스터키",
      "D) CA 최상위 루트 개인키"
    ],
    "answer": "B",
    "explanation": "클라이언트는 인증서와 동봉되어 날아온 '서버 고유의 공개키'로 임시 난수 키(Premaster Secret)를 강하게 잠가 서버로 전달합니다. 비대칭 구조의 특성상 서버 소유의 개인키로만 열 수 있어 탈취 위협을 원천 봉쇄합니다.",
    "supplementary": "암호를 해독해 낸 서버는 클라이언트와 동일 주기를 계산하여 하나의 '공유 대칭 키'를 최종 조합해 냅니다. 이후 데이터 본문 송수신은 속도가 빠른 대칭 키 방식만 차용하여 컴퓨팅 자원을 보전합니다.",
    "keyword": "서버 공개키 비대칭 암호"
  },

  // DS 초급
  {
    "id": "q_ds_beg_1",
    "topic": "자료구조",
    "level": "초급",
    "type": "multiple",
    "question": "배열(Array)과 연결 리스트(Linked List)의 특성을 옳게 설명하지 않은 항목은 무엇입니까?",
    "options": [
      "A) 배열은 임의의 원소에 인덱스로 O(1) 수준으로 빠르게 찾아갈 수 있다.",
      "B) 연결 리스트는 메모리 상에 물리적으로 무조건 일렬 정렬되어 원소를 보관한다.",
      "C) 연결 리스트는 추가 삽입이나 중간 삭제 시 주소 포인터 고리만 전환해 O(1)에 완료한다.",
      "D) 배열은 초기 설계 시 정적인 크기로 선언되어 유동적인 증설에 제한을 겪는다."
    ],
    "answer": "B",
    "explanation": "연결 리스트의 노드들은 물리적으로 무작위 파편화되어 메모리에 뿌려져 있으며, 단지 이전 노드가 가지고 있는 다음 노드의 메모리 포인터 주소를 쫓아서 논리적으로만 연속성을 유지합니다.",
    "supplementary": "물리적으로 따닥따닥 이어 붙어 상주하는 것은 배열입니다. 배열은 이 완벽한 밀착성 덕에 시작 메모리 주소 + 인덱스 곱하기 바이트 크기 연산만으로 목표 데이터의 정확한 좌표를 즉각 정밀 포착합니다.",
    "keyword": "비연속 메모리 링크"
  },

  // DS 중급
  {
    "id": "q_ds_int_1",
    "topic": "자료구조",
    "level": "중급",
    "type": "multiple",
    "question": "자료구조 큐(Queue)의 고유한 논리 원칙을 가장 올바르게 서술한 약어는 무엇입니까?",
    "options": [
      "A) LIFO (Last-In, First-Out)",
      "B) LILO (Last-In, Last-Out)",
      "C) FIFO (First-In, First-Out)",
      "D) FILO (First-In, Last-Out)"
    ],
    "answer": "C",
    "explanation": "큐는 먼저 들어간 자료가 출구 쪽을 타고 먼저 인출되는 전형적인 선입선출(First-In, First-Out) 자료구조입니다.",
    "supplementary": "스택은 가로막힌 원통 형태로 맨 나중에 누적된 데이터가 입구 쪽에서 먼저 빠져나오는 후입선출(LIFO)을 따릅니다.",
    "keyword": "FIFO 대기열"
  },

  // DS 고급
  {
    "id": "q_ds_adv_1",
    "topic": "자료구조",
    "level": "고급",
    "type": "multiple",
    "question": "해시 테이블의 충돌(Collision) 해결 전술 중, 버킷 내에 데이터가 겹칠 경우 빈자리를 다른 버킷 주소에서 차례로 뒤져 수납하는 기법이 아닌 것은 무엇입니까?",
    "options": [
      "A) 개별 체이닝 (Separate Chaining)",
      "B) 선형 조사법 (Linear Probing)",
      "C) 제곱 조사법 (Quadratic Probing)",
      "D) 이중 해싱 (Double Hashing)"
    ],
    "answer": "A",
    "explanation": "개별 체이닝은 충돌 발생 시 주소를 변경하는 것이 아니라, 해당 충돌 버킷 자리에 링크드 리스트 등의 포인터 연결 고리를 매달아 데이터를 줄줄이 추가해 나가는 기법입니다. 다른 버킷 영역을 넘보지 않는 닫힌 해결 기법입니다.",
    "supplementary": "나머지 B, C, D 기법들은 충돌 발생 시 임의의 이동 규칙에 따라 배열 내의 비어 있는 다른 인덱스 주소를 재차 찾아가므로 '개방 주소법(Open Addressing)' 범주에 묶입니다.",
    "keyword": "체이닝과 개방주소"
  },

  // DB 초급
  {
    "id": "q_db_beg_1",
    "topic": "데이터베이스",
    "level": "초급",
    "type": "multiple",
    "question": "관계형 데이터베이스(RDBMS)의 설계에서 각 행을 유일하게 규명할 수 있도록 보증하는 식별 키는 무엇입니까?",
    "options": [
      "A) 외래 키 (Foreign Key)",
      "B) 대리자 키 (Delegate Key)",
      "C) 복합 정합 키 (Composite Key)",
      "D) 기본 키 (Primary Key)"
    ],
    "answer": "D",
    "explanation": "기본 키(Primary Key)는 테이블 내부의 레코드들이 유일무이함을 선포하고 식별할 수 있는 고유 키로서 중복(Duplicate)이나 빈 데이터(Null)를 허용하지 않습니다.",
    "supplementary": "외래 키는 다른 테이블의 기본 키를 참조하여 종속적이고 결속력 높은 1:N 조인 관계를 강제하는 구조를 자아냅니다.",
    "keyword": "기본키 제약조건"
  },

  // DB 중급
  {
    "id": "q_db_int_1",
    "topic": "데이터베이스",
    "level": "중급",
    "type": "multiple",
    "question": "데이터베이스 트랜잭션의 신뢰 보증 조건인 ACID 중에서, 트랜잭션의 제반 수반 업무들이 아예 다 실행 처리되든지 아니면 단 한 개도 기록되지 않은 순수 초기 상태로 보전되어야 한다는 조건을 지칭하는 항목은 무엇입니까?",
    "options": [
      "A) 원자성 (Atomicity)",
      "B) 일관성 (Consistency)",
      "C) 격리성 (Isolation)",
      "D) 지속성 (Durability)"
    ],
    "answer": "A",
    "explanation": "원자성(Atomicity)은 실행 도중 에러나 단절이 생길 시 그 시점까지의 처리를 모두 무효로 번복하는 롤백(Rollback)을 집행해 모든 상황을 '전부 완료' 또는 '수행 안 됨'으로 단일화합니다.",
    "supplementary": "일관성은 트랜잭션 전후의 상태 제약 조건 보전, 격리성은 병렬 동작 시 독점 분리, 지속성은 디스크에 영속 기록됨을 뜻합니다.",
    "keyword": "트랜잭션 원자성"
  },

  // DB 고급
  {
    "id": "q_db_adv_1",
    "topic": "데이터베이스",
    "level": "고급",
    "type": "multiple",
    "question": "데이터베이스 인덱스가 대다수 탑재하는 B-Tree 자료구조의 조회 시간 복잡도는 평균적으로 어떻게 도출됩니까?",
    "options": [
      "A) O(1)",
      "B) O(log N)",
      "C) O(N)",
      "D) O(N log N)"
    ],
    "answer": "B",
    "explanation": "B-Tree 구조는 다진 탐색 트리로서 노드가 들어차 있어도 분기를 통하여 루트에서 리프 노드까지 타고 갈 수 있는 레벨이 극히 낮습니다. 따라서 검색 속도가 입력 데이터 증가량 대비 극히 낮게 성장하여 O(log N)의 압도적인 검색 속도를 뽐냅니다.",
    "supplementary": "인덱스는 쿼리 조건절(WHERE) 탐색을 번개처럼 만들어주지만, 컬럼 값을 계속 고쳐 쓰는 UPDATE나 대규모 INSERT 시 매번 트리 높이를 조정하고 밸런스를 맞추므로 오버헤드가 누적됩니다.",
    "keyword": "B-Tree 로그 탐색"
  },

  // Algorithm 초급
  {
    "id": "q_algo_beg_1",
    "topic": "알고리즘",
    "level": "초급",
    "type": "multiple",
    "question": "시간 복잡도의 점근적 분석을 나타내는 Big-O 표기 모델에서, 배열 크기가 증가하여도 수행 시간이 단 1초도 지연되지 않고 항상 등비적인 속도로 완료되는 상수 시간 복잡도 기호는 무엇입니까?",
    "options": [
      "A) O(1)",
      "B) O(log N)",
      "C) O(N)",
      "D) O(2^N)"
    ],
    "answer": "A",
    "explanation": "O(1)은 입력 집합체의 원소 수가 기하급수적으로 폭증하더라도 고정된 1회의 대수 연산 내에 종결되는 최적 등급의 효율을 나타냅니다.",
    "supplementary": "주어진 정수 인덱스로 특정 셀 주소 데이터의 값을 즉석으로 반환하는 구조가 전형적인 O(1) 스펙트럼에 속합니다.",
    "keyword": "상수 시간 복잡도"
  },

  // Algorithm 중급
  {
    "id": "q_algo_int_1",
    "topic": "알고리즘",
    "level": "중급",
    "type": "multiple",
    "question": "병합 정렬(Merge Sort)과 퀵 정렬(Quick Sort)의 연산 한계에 대한 대조 분석 중, 옳지 않은 것은 무엇입니까?",
    "options": [
      "A) 병합 정렬은 쪼갠 결과를 모으는 템포러리 임시 배열 메모리가 별도로 요구된다.",
      "B) 퀵 정렬은 기준점(Pivot) 선정이 계속해서 편향되게 추출될 시, 최악에는 O(N^2)까지 급락할 위험을 지닌다.",
      "C) 병합 정렬은 평균 속도는 O(N log N)이지만, 극도로 꼬인 배열을 집어넣으면 최악 속도는 O(N^2)이다.",
      "D) 퀵 정렬은 추가 보조 배열의 메모리를 거의 소모하지 않고 자체적인 교환을 감행하여 인-플레이스 제자리 정렬에 가깝다."
    ],
    "answer": "C",
    "explanation": "병합 정렬은 입력 데이터의 상태가 어떻게 망가져 있든, 반으로 고르게 분할하고 수거하는 작업을 기계적으로 엄격 적용하므로 최악, 최선, 평균 시나리오 모두 불변의 O(N log N) 안정성을 지켜냅니다.",
    "supplementary": "반면 퀵 정렬은 기준 요소가 최대나 최소로 한쪽으로 기우는 극적인 정렬 파괴 상황에서 분할 대칭이 무너져 최대 O(N^2)의 비극적 지연에 귀착될 수도 있습니다.",
    "keyword": "정렬 안정성과 편향성"
  },

  // Algorithm 고급
  {
    "id": "q_algo_adv_1",
    "topic": "알고리즘",
    "level": "고급",
    "type": "multiple",
    "question": "동적 계획법(Dynamic Programming)의 핵심 설계 방식 중, 큰 문제를 풀어가는 연쇄 작용의 최종 결과물들을 배열 테이블이나 캐시에 영구 마킹하여 중복 호출을 막는 효율 개선 용어는 무엇입니까?",
    "options": [
      "A) 백트래킹 (Backtracking)",
      "B) 타뷸레이션 (Tabulation) 또는 메모이제이션 (Memoization)",
      "C) 탐욕적 선택 (Greedy Selection)",
      "D) 분할 결합 (Divide and Conquer)"
    ],
    "answer": "B",
    "explanation": "한번 계산된 하위 문제 값을 테이블 배열에 영구히 담아 두고(메모이제이션/타뷸레이션), 필요할 때 꺼내 쓰는 재사용 프로세스를 통해 하위 트리의 반복 유발을 완전 퇴치합니다.",
    "supplementary": "단순 재귀 피보나치는 O(2^N)으로 입력 50만 넘어가도 연산 폭주로 크래시가 나지만, 메모이제이션을 장착한 DP는 O(N)으로 수밀리초 내에 해답을 토해냅니다.",
    "keyword": "DP 연산 결과 캐싱"
  }
];

export const MOCK_DIAGNOSES = {
  "topWeaknesses": [
    { "topic": "운영체제", "correctRate": 40, "keywords": "CPU 스케줄링, 페이지 교체 알고리즘, 데드락 발생 4대 조건" },
    { "topic": "네트워크", "correctRate": 55, "keywords": "SSL/TLS 핸드셰이크 인증서 검증, 대칭키 협상, IP 주소체계" },
    { "topic": "자료구조", "correctRate": 60, "keywords": "개방주소법 해싱 충돌 처리, 포인터 구조 연결리스트 메모리 파편화" }
  ],
  "learningPath": {
    "운영체제": ["기초 메모리 계층 및 프로세스 정의 학습", "CPU 멀티 프로세싱 및 기아 방지 우선순위 큐 연동", "가상메모리 세그멘테이션 및 디스크 스래싱 방어 기법"],
    "네트워크": ["OSI 7계층 별 포트와 프로토콜 핵심 목적 정리", "TCP 신뢰성 제어를 위한 슬라이딩 윈도우 메커니즘", "HTTPS 인증 기관(CA) 체인 구축과 보안 웹 트렌드 조사"],
    "자료구조": ["선형 스택 큐 순수 응용법 연마", "이진 탐색 트리 및 AVL 자가 균형 트리 시뮬레이션 구현", "해싱 로드팩터에 따른 분해 성능 테스트 실습"]
  },
  "nextGoal": "운영체제 CPU 스케줄링의 기아 현상 예방법과 데드락 검출 알고리즘을 1단계부터 정복하기"
};
