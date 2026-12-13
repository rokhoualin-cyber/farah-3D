plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.farah3d.iptv"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.farah3d.iptv"
        minSdk = 23
        targetSdk = 34
        versionCode = 1
        versionName = "2.4.0"

        val appUrl = System.getenv("FARAH3D_APP_URL")
            ?: "https://ais-pre-4qmvzntqdo4wkmhvlf2iwj-799014726425.europe-west2.run.app"
        buildConfigField("String", "APP_URL", "\"$appUrl\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.6.1")
}
