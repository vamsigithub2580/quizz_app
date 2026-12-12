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