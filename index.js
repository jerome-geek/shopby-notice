const Scheduler = require('./src/scheduler');

// 명령행 인수 처리
const args = process.argv.slice(2);
const command = args[0];

const scheduler = new Scheduler();

// 명령어 처리
switch (command) {
    case 'crawl':
        // 즉시 크롤링 실행
        scheduler.runCrawl().then(() => {
            process.exit(0);
        });
        break;

    case 'status':
        // 상태 확인
        scheduler.getStatus();
        break;

    case 'history':
        // 히스토리 조회
        scheduler.getHistory();
        break;

    case 'stop':
        // 스케줄 중지
        scheduler.stop();
        break;

    default:
        // 기본: 스케줄 시작
        const cronExpression = args[0] || '0 */30 * * * *'; // 30분마다
        scheduler.start(cronExpression);

        // 종료 시 정리
        process.on('SIGINT', () => {
            console.log('\n🛑 프로그램을 종료합니다...');
            scheduler.stop();
            process.exit(0);
        });

        process.on('SIGTERM', () => {
            console.log('\n🛑 프로그램을 종료합니다...');
            scheduler.stop();
            process.exit(0);
        });
        break;
}
