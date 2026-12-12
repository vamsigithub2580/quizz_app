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

                powershell '''
                    $ErrorActionPreference = "Stop"

                    Write-Host "Checking backend image..."

                    $backendImage = docker service inspect quizz_backend --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}'

                    if ($LASTEXITCODE -ne 0) {
                        throw "Backend inspection failed"
                    }

                    $expectedBackend = "quizz-backend:$env:BUILD_NUMBER"

                    Write-Host "Expected: $expectedBackend"
                    Write-Host "Actual:   $backendImage"

                    if ($backendImage.Trim() -ne $expectedBackend) {
                        throw "Backend image mismatch"
                    }

                    Write-Host "Checking frontend image..."

                    $frontendImage = docker service inspect quizz_web --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}'

                    if ($LASTEXITCODE -ne 0) {
                        throw "Frontend inspection failed"
                    }

                    $expectedFrontend = "quizz-frontend:$env:BUILD_NUMBER"

                    Write-Host "Expected: $expectedFrontend"
                    Write-Host "Actual:   $frontendImage"

                    if ($frontendImage.Trim() -ne $expectedFrontend) {
                        throw "Frontend image mismatch"
                    }

                    Write-Host "Checking frontend availability..."

                    curl.exe -fsS --max-time 10 http://localhost:8081/ -o NUL

                    if ($LASTEXITCODE -ne 0) {
                        throw "Frontend HTTP check failed"
                    }

                    Write-Host "Checking backend health..."

                    $response = curl.exe -fsS --max-time 10 http://localhost:8081/api/actuator/health

                    if ($LASTEXITCODE -ne 0) {
                        throw "Backend HTTP health check failed"
                    }
                    

                    $health = $response | ConvertFrom-Json


                    Write-Host "Application health: $($health.status)"

                    if ($health.status -ne "UP") {
                        throw "Backend is unhealthy"
                    }

                    Write-Host "Deployment verification successful."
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