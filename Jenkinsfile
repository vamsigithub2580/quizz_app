pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timestamps()
        skipDefaultCheckout(true)
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                bat 'git log -1 --oneline'
            }
        }

        stage('Build Backend Image') {
            steps {
                bat 'docker build -t quizz-backend:%BUILD_NUMBER% ./backend'
            }
        }

        stage('Build Frontend Image') {
            steps {
                bat 'docker build -t quizz-frontend:%BUILD_NUMBER% ./frontend'
            }
        }

        stage('Deploy to Docker Swarm') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'quizz-admin-credentials',
                    usernameVariable: 'ADMIN_USER',
                    passwordVariable: 'ADMIN_HASH'
                )]) {
                    bat '''
                        @echo off
                        set "IMAGE_TAG=%BUILD_NUMBER%"
                        docker stack deploy --resolve-image never --detach=false -c docker-stack.yml quizz
                    '''
                }
            }
        }

stage('Verify Deployment') {
    steps {
        bat 'docker stack services quizz'

        timeout(time: 3, unit: 'MINUTES') {
            retry(10) {
                sleep time: 10, unit: 'SECONDS'

                bat '''
                    @echo off

                    echo Checking backend image...
                    docker service inspect quizz_backend --format "{{.Spec.TaskTemplate.ContainerSpec.Image}}" | findstr /X /L "quizz-backend:%BUILD_NUMBER%"
                    if errorlevel 1 exit /b 1

                    echo Checking frontend image...
                    docker service inspect quizz_web --format "{{.Spec.TaskTemplate.ContainerSpec.Image}}" | findstr /X /L "quizz-frontend:%BUILD_NUMBER%"
                    if errorlevel 1 exit /b 1

                    echo Checking frontend availability...
                    curl.exe -fsS --max-time 10 http://localhost:8081/ -o NUL
                    if errorlevel 1 exit /b 1

                    echo Checking backend health...
                    curl.exe -fsS --max-time 10 http://localhost:8081/api/actuator/health
                    if errorlevel 1 exit /b 1

                    echo Deployment verification successful.
                '''
            }
        }
    }
}
    }

    post {
        success {
            echo 'Application build and deployment completed successfully'
        }
        failure {
            echo 'Pipeline failed. Check console output.'
        }
    }
}