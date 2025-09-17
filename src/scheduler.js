const cron = require('node-cron');
const NHNCommerceCrawler = require('./crawler');
const Notifier = require('./notifier');

class Scheduler {
    constructor() {
        this.crawler = new NHNCommerceCrawler();
        this.notifier = new Notifier();
        this.isRunning = false;
        this.job = null;
    }

    // 크롤링 실행
    async runCrawl() {
        if (this.isRunning) {
            console.log('⏳ 이미 크롤링이 실행 중입니다.');
            return;
        }

        this.isRunning = true;
        console.log(`\n🕐 크롤링 시작: ${new Date().toLocaleString('ko-KR')}`);

        try {
            await this.crawler.init();
            const result = await this.crawler.getNewArticles();

            // 새 글 알림
            this.notifier.notifyNewArticles(result.newArticles);

            // 알림 히스토리 저장
            if (result.newArticles.length > 0) {
                this.notifier.saveNotification(result.newArticles);
            }

            console.log(
                `📊 총 ${result.totalArticles}개 게시글 중 ${result.newArticles.length}개 새 글 발견`
            );
        } catch (error) {
            console.error('❌ 크롤링 실행 중 오류:', error.message);
        } finally {
            await this.crawler.close();
            this.isRunning = false;
            console.log(
                `✅ 크롤링 완료: ${new Date().toLocaleString('ko-KR')}\n`
            );
        }
    }

    // 스케줄 시작
    start(cronExpression = '0 */30 * * * *') {
        // 기본: 30분마다
        if (this.job) {
            console.log('⚠️ 이미 스케줄이 실행 중입니다.');
            return;
        }

        console.log(`🚀 스케줄러 시작: ${cronExpression}`);
        console.log('📋 사용 가능한 명령어:');
        console.log('  - npm run crawl: 즉시 크롤링 실행');
        console.log('  - npm run status: 상태 확인');
        console.log('  - npm run stop: 스케줄 중지');
        console.log('  - Ctrl+C: 프로그램 종료\n');

        this.job = cron.schedule(
            cronExpression,
            () => {
                this.runCrawl();
            },
            {
                scheduled: true,
                timezone: 'Asia/Seoul',
            }
        );

        // 시작 시 즉시 한 번 실행
        this.runCrawl();
    }

    // 스케줄 중지
    stop() {
        if (this.job) {
            this.job.stop();
            this.job = null;
            console.log('⏹️ 스케줄러 중지됨');
        } else {
            console.log('⚠️ 실행 중인 스케줄이 없습니다.');
        }
    }

    // 상태 확인
    getStatus() {
        const status = {
            isRunning: this.isRunning,
            isScheduled: !!this.job,
            lastNotification: this.notifier.getLastNotificationTime(),
            notificationCount: this.notifier.getNotificationHistory().length,
        };

        console.log('\n📊 현재 상태:');
        console.log(`  크롤링 실행 중: ${status.isRunning ? '✅' : '❌'}`);
        console.log(`  스케줄 활성화: ${status.isScheduled ? '✅' : '❌'}`);
        console.log(`  마지막 알림: ${status.lastNotification || '없음'}`);
        console.log(`  총 알림 횟수: ${status.notificationCount}회\n`);

        return status;
    }

    // 알림 히스토리 조회
    getHistory() {
        const history = this.notifier.getNotificationHistory();
        console.log('\n📜 알림 히스토리:');

        if (history.length === 0) {
            console.log('  알림 기록이 없습니다.\n');
            return;
        }

        history.slice(-10).forEach((notification, index) => {
            console.log(
                `  ${index + 1}. ${notification.timestamp} - ${
                    notification.count
                }개 새 글`
            );
            notification.articles.forEach((article) => {
                console.log(`     - [${article.category}] ${article.title}`);
            });
        });
        console.log('');
    }
}

module.exports = Scheduler;
