pipeline {
  agent {
    docker {
      image 'node:22-bookworm'
      args '--ipc=host'
    }
  }

  parameters {
    choice(name: 'ENV', choices: ['qa', 'uat'], description: 'Ambiente onde os testes correm')
    string(name: 'BASE_URL', defaultValue: '', description: 'URL da aplicação vista pelo agente')
  }

  environment {
    CI = 'true'
    TEST_ENV = "${params.ENV}"
  }

  stages {
    stage('Instalar') {
      steps {
        sh 'npm ci'
        sh 'npx playwright install --with-deps chromium'
      }
    }
    stage('Testar') {
      steps {
        sh 'npx playwright test --grep @smoke'
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'results/junit.xml'
      archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
    }
  }
}
