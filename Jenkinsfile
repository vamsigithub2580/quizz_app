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
    }

    post {
        success {
            echo 'Application images built successfully'
        }

        failure {
            echo 'Pipeline failed. Check console output.'
        }
    }
}