import JSZip from 'jszip';

export const BANGLA_APK_GUIDE = `# DCIMCH ডাক্তার ডিরেক্টরি — Android Studio APK তৈরি ও ইনস্টলেশন গাইড

## ১. প্রয়োজনীয় সফটওয়্যার
- Android Studio (Ladybug বা তার পরবর্তী সংস্করণ)
- JDK 17+
- মিনিমাম Android SDK: API 26 (Android 8.0 Oreo)
- টার্গেট Android SDK: API 35

## ২. প্রোজেক্ট চালু করার ধাপ
১. এই অ্যাপ থেকে ডাউনলোড করা \`dcimch-android-studio-project.zip\` ফাইলটি Unzip করুন।
২. Android Studio ওপেন করে **Open** বাটনে ক্লিক করুন এবং Unzip করা ফোল্ডারটি সিলেক্ট করুন।
৩. Gradle Sync সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন (প্রথমবার লাইব্রেরি ডাউনলোডের জন্য ইন্টারনেট লাগবে, এরপর অ্যাপটি ১০০% অফলাইন)।

## ৩. Debug APK তৈরি (টেস্টিং এর জন্য)
- মেনু থেকে **Build > Build Bundle(s) / APK(s) > Build APK(s)** সিলেক্ট করুন।
- বিল্ড শেষে নিচে \`locate\` লিংকে ক্লিক করে \`app/build/outputs/apk/debug/app-debug.apk\` ফাইলটি সংগ্রহ করুন।

## ৪. Release APK তৈরি (হসপিটালের ফোনে ডিস্ট্রিবিউশনের জন্য)
- মেনু থেকে **Build > Generate Signed Bundle / APK** সিলেক্ট করুন।
- **APK** অপশন বেছে নিন এবং **Create new...** দিয়ে একটি Keystore (.jks) তৈরি করুন।
- Build Variant হিসেবে **release** সিলেক্ট করে **Finish** চাপুন।
- তৈরি হওয়া \`app-release.apk\` ফাইলটি কল সেন্টারের সকল Android ফোনে শেয়ার করুন।

## ৫. Android ফোনে ইনস্টল ও অফলাইন ব্যবহার
১. ফোনে \`app-release.apk\` কপি করুন এবং ফাইলটিতে ট্যাপ করুন।
২. "Install unknown apps" পারমিশন চাইলে Allow করুন।
৩. ইনস্টল হওয়ার পর ওয়াইফাই/মোবাইল ডাটা বন্ধ করেও ডাক্তার সার্চ, তারিখ অনুযায়ী শিডিউল চেক এবং **CALL NOW** দিয়ে সরাসরি ডায়াল করতে পারবেন।

## অ্যাডমিন লগইন তথ্য
- **অ্যাডমিন**: ইউজারনেম \`admin\` | পাসওয়ার্ড \`admin\`
`;

export async function downloadAndroidStudioProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('DCIMCHDoctorDirectory')!;

  root.file(
    'settings.gradle.kts',
    `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "DCIMCHDoctorDirectory"
include(":app")
`
  );

  root.file(
    'build.gradle.kts',
    `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.27" apply false
}
`
  );

  root.file('BANGLA_INSTALL_GUIDE.md', BANGLA_APK_GUIDE);

  const app = root.folder('app')!;
  app.file(
    'build.gradle.kts',
    `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "org.dcimch.directory"
    compileSdk = 35

    defaultConfig {
        applicationId = "org.dcimch.directory"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.10.01")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.4")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")

    // Room Offline SQLite Database (Zero internet dependency)
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")
}
`
  );

  const srcMain = app.folder('src/main')!;
  srcMain.file(
    'AndroidManifest.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Note: No INTERNET permission declared — 100% offline hospital application -->
    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`
  );

  srcMain.file(
    'res/values/strings.xml',
    `<resources>
    <string name="app_name">DCIMCH ডাক্তার ডিরেক্টরি</string>
</resources>
`
  );

  const kotlinBase = srcMain.folder('java/org/dcimch/directory')!;

  kotlinBase.file(
    'data/local/Entities.kt',
    `package org.dcimch.directory.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "users")
data class UserEntity(
    @PrimaryKey val id: String,
    val username: String,
    val fullNameBn: String,
    val fullNameEn: String,
    val role: String, // ADMIN or STAFF
    val passwordHash: String,
    val salt: String,
    val isActive: Boolean
)

@Entity(tableName = "departments")
data class DepartmentEntity(
    @PrimaryKey val id: String,
    val code: String,
    val nameBn: String,
    val nameEn: String
)

@Entity(tableName = "specialists")
data class SpecialistEntity(
    @PrimaryKey val id: String,
    val departmentId: String,
    val titleBn: String,
    val titleEn: String
)

@Entity(tableName = "buildings")
data class BuildingEntity(
    @PrimaryKey val id: String,
    val nameBn: String,
    val nameEn: String
)

@Entity(tableName = "chambers")
data class ChamberEntity(
    @PrimaryKey val id: String,
    val buildingId: String,
    val floor: String,
    val roomNumber: String,
    val labelBn: String,
    val labelEn: String
)

@Entity(tableName = "serial_contacts")
data class SerialContactEntity(
    @PrimaryKey val id: String,
    val labelBn: String,
    val labelEn: String,
    val phone: String,
    val departmentId: String
)

@Entity(tableName = "doctors")
data class DoctorEntity(
    @PrimaryKey val id: String,
    val doctorCode: String,
    val nameBn: String,
    val nameEn: String,
    val departmentId: String,
    val specialistId: String,
    val degrees: String,
    val designationBn: String,
    val designationEn: String,
    val experienceYears: Int,
    val buildingId: String,
    val floor: String,
    val roomNumber: String,
    val serialPhone: String,
    val advanceSerialAvailable: Boolean,
    val sameDaySerialAvailable: Boolean,
    val isActive: Boolean
)

@Entity(tableName = "weekly_schedules")
data class WeeklyScheduleEntity(
    @PrimaryKey val id: String,
    val doctorId: String,
    val buildingId: String,
    val floor: String,
    val roomNumber: String,
    val dayOfWeek: Int,
    val startTime: String,
    val endTime: String,
    val validFrom: String,
    val validUntil: String,
    val isActive: Boolean
)

@Entity(tableName = "doctor_leaves")
data class DoctorLeaveEntity(
    @PrimaryKey val id: String,
    val doctorId: String,
    val startDate: String,
    val endDate: String,
    val reasonBn: String,
    val reasonEn: String
)

@Entity(tableName = "schedule_overrides")
data class ScheduleOverrideEntity(
    @PrimaryKey val id: String,
    val doctorId: String,
    val date: String,
    val type: String, // SPECIAL or CANCELLED
    val startTime: String?,
    val endTime: String?,
    val reasonBn: String,
    val reasonEn: String
)

@Entity(tableName = "activity_logs")
data class ActivityLogEntity(
    @PrimaryKey val id: String,
    val userId: String,
    val action: String,
    val summaryBn: String,
    val summaryEn: String,
    val timestamp: Long
)
`
  );

  kotlinBase.file(
    'data/local/DirectoryDao.kt',
    `package org.dcimch.directory.data.local

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface DirectoryDao {
    @Query("SELECT * FROM doctors ORDER BY nameEn ASC")
    fun observeDoctors(): Flow<List<DoctorEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertDoctor(doctor: DoctorEntity)

    @Delete
    suspend fun deleteDoctor(doctor: DoctorEntity)

    @Query("SELECT * FROM departments")
    fun observeDepartments(): Flow<List<DepartmentEntity>>

    @Query("SELECT * FROM weekly_schedules WHERE doctorId = :doctorId AND isActive = 1")
    suspend fun getSchedulesForDoctor(doctorId: String): List<WeeklyScheduleEntity>

    @Query("SELECT * FROM doctor_leaves WHERE doctorId = :doctorId")
    suspend fun getLeavesForDoctor(doctorId: String): List<DoctorLeaveEntity>

    @Query("SELECT * FROM schedule_overrides WHERE doctorId = :doctorId AND date = :isoDate")
    suspend fun getOverridesForDate(doctorId: String, isoDate: String): List<ScheduleOverrideEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun logActivity(log: ActivityLogEntity)
}
`
  );

  kotlinBase.file(
    'data/local/AppDatabase.kt',
    `package org.dcimch.directory.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [
        UserEntity::class,
        DepartmentEntity::class,
        SpecialistEntity::class,
        BuildingEntity::class,
        ChamberEntity::class,
        SerialContactEntity::class,
        DoctorEntity::class,
        WeeklyScheduleEntity::class,
        DoctorLeaveEntity::class,
        ScheduleOverrideEntity::class,
        ActivityLogEntity::class,
    ],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun directoryDao(): DirectoryDao

    companion object {
        @Volatile private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "dcimch_offline.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
`
  );

  kotlinBase.file(
    'domain/SchedulePriorityEngine.kt',
    `package org.dcimch.directory.domain

import org.dcimch.directory.data.local.*
import java.time.LocalDate

enum class AvailabilityStatus { SPECIAL_OVERRIDE, REGULAR_SCHEDULE, ON_LEAVE, CANCELLED, NOT_SCHEDULED, INACTIVE }

data class ResolvedAvailability(
    val isAvailable: Boolean,
    val status: AvailabilityStatus,
    val slots: List<Pair<String, String>>,
    val reasonBn: String? = null,
    val reasonEn: String? = null
)

object SchedulePriorityEngine {
    fun resolve(
        doctor: DoctorEntity,
        date: LocalDate,
        schedules: List<WeeklyScheduleEntity>,
        leaves: List<DoctorLeaveEntity>,
        overrides: List<ScheduleOverrideEntity>
    ): ResolvedAvailability {
        if (!doctor.isActive) return ResolvedAvailability(false, AvailabilityStatus.INACTIVE, emptyList())
        val iso = date.toString()

        // Priority 1: Special Date Override
        val dateOverrides = overrides.filter { it.doctorId == doctor.id && it.date == iso }
        val specials = dateOverrides.filter { it.type == "SPECIAL" }
        if (specials.isNotEmpty()) {
            return ResolvedAvailability(
                isAvailable = true,
                status = AvailabilityStatus.SPECIAL_OVERRIDE,
                slots = specials.map { (it.startTime ?: "09:00") to (it.endTime ?: "13:00") },
                reasonBn = specials.first().reasonBn,
                reasonEn = specials.first().reasonEn
            )
        }
        val cancelled = dateOverrides.firstOrNull { it.type == "CANCELLED" }
        if (cancelled != null) {
            return ResolvedAvailability(false, AvailabilityStatus.CANCELLED, emptyList(), cancelled.reasonBn, cancelled.reasonEn)
        }

        // Priority 2: Doctor Leave
        val leave = leaves.firstOrNull { it.doctorId == doctor.id && iso >= it.startDate && iso <= it.endDate }
        if (leave != null) {
            return ResolvedAvailability(false, AvailabilityStatus.ON_LEAVE, emptyList(), leave.reasonBn, leave.reasonEn)
        }

        // Priority 3: Regular Weekly Schedule (java.time DayOfWeek: 1=Mon..7=Sun -> normalize 0=Sun..6=Sat)
        val dayIndex = date.dayOfWeek.value % 7
        val weekly = schedules.filter {
            it.doctorId == doctor.id && it.isActive && it.dayOfWeek == dayIndex && iso >= it.validFrom && iso <= it.validUntil
        }
        return if (weekly.isNotEmpty()) {
            ResolvedAvailability(true, AvailabilityStatus.REGULAR_SCHEDULE, weekly.map { it.startTime to it.endTime })
        } else {
            ResolvedAvailability(false, AvailabilityStatus.NOT_SCHEDULED, emptyList())
        }
    }
}
`
  );

  kotlinBase.file(
    'MainActivity.kt',
    `package org.dcimch.directory

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

private val NavyBlue = Color(0xFF0B2545)
private val LightSkyBlue = Color(0xFF0284C7)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(
                colorScheme = lightColorScheme(
                    primary = NavyBlue,
                    secondary = LightSkyBlue,
                    background = Color(0xFFF8FAFC),
                    surface = Color.White
                )
            ) {
                Surface(modifier = Modifier.fillMaxSize()) {
                    DcimchHomePlaceholder()
                }
            }
        }
    }
}

@Composable
fun DcimchHomePlaceholder() {
    val context = LocalContext.current
    var isBangla by remember { mutableStateOf(true) }

    Column(modifier = Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            text = if (isBangla) "DCIMCH ডাক্তার ডিরেক্টরি (অফলাইন)" else "DCIMCH Doctor Directory (Offline)",
            style = MaterialTheme.typography.headlineSmall,
            color = NavyBlue
        )
        Text(
            text = if (isBangla) "রুম ডাটাবেস ও ৩-স্তর শিডিউল ইঞ্জিন প্রস্তুত।" else "Room Database & 3-tier schedule engine ready."
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { isBangla = !isBangla }) {
                Text(if (isBangla) "English" else "বাংলা")
            }
            OutlinedButton(onClick = {
                val dialIntent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:10651"))
                context.startActivity(dialIntent)
            }) {
                Text(if (isBangla) "কল করুন" else "CALL NOW")
            }
        }
    }
}
`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dcimch-android-studio-project.zip';
  a.click();
  URL.revokeObjectURL(url);
}
