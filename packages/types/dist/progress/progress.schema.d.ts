import z from "zod";
export declare const ProgressQuerySchema: z.ZodObject<{
    languageCode: z.ZodString;
}, z.core.$strip>;
export declare const LevelConfidenceSchema: z.ZodEnum<{
    UNVERIFIED: "UNVERIFIED";
    PROVISIONAL: "PROVISIONAL";
    CONFIRMED: "CONFIRMED";
}>;
export declare const ProgressChannelSchema: z.ZodEnum<{
    vocabulary: "vocabulary";
    writing: "writing";
    reading: "reading";
}>;
export declare const LevelAssessmentKindSchema: z.ZodEnum<{
    INITIAL_CALIBRATION: "INITIAL_CALIBRATION";
    PERIODIC_CHECKPOINT: "PERIODIC_CHECKPOINT";
    LEVEL_UP_CHECK: "LEVEL_UP_CHECK";
}>;
export declare const LevelAssessmentSummarySchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<{
        INITIAL_CALIBRATION: "INITIAL_CALIBRATION";
        PERIODIC_CHECKPOINT: "PERIODIC_CHECKPOINT";
        LEVEL_UP_CHECK: "LEVEL_UP_CHECK";
    }>;
    previousLevel: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    assessedCefr: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    confidence: z.ZodEnum<{
        UNVERIFIED: "UNVERIFIED";
        PROVISIONAL: "PROVISIONAL";
        CONFIRMED: "CONFIRMED";
    }>;
    activeChannels: z.ZodArray<z.ZodEnum<{
        vocabulary: "vocabulary";
        writing: "writing";
        reading: "reading";
    }>>;
    verdictSummary: z.ZodString;
    createdAt: z.ZodString;
}, z.core.$strip>;
export declare const ProgressSkillItemSchema: z.ZodObject<{
    weightPercent: z.ZodNumber;
    baseWeightPercent: z.ZodNumber;
    progressPercent: z.ZodNumber;
    points: z.ZodNumber;
    isActive: z.ZodBoolean;
    passedTextsCount: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const ProgressOverviewSchema: z.ZodObject<{
    currentLevel: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    targetLevel: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    assessedLevel: z.ZodNullable<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>;
    levelConfidence: z.ZodEnum<{
        UNVERIFIED: "UNVERIFIED";
        PROVISIONAL: "PROVISIONAL";
        CONFIRMED: "CONFIRMED";
    }>;
    isCalibrating: z.ZodBoolean;
    calibrationPercent: z.ZodNumber;
    activeChannels: z.ZodArray<z.ZodEnum<{
        vocabulary: "vocabulary";
        writing: "writing";
        reading: "reading";
    }>>;
    levelPoints: z.ZodNumber;
    thresholdPoints: z.ZodNumber;
    progressPercent: z.ZodNumber;
    totalWords: z.ZodNumber;
    reviewedWords: z.ZodNumber;
    weeklyAddedWords: z.ZodNumber;
    streakDays: z.ZodNumber;
    streakFreezesLeft: z.ZodNumber;
    skills: z.ZodObject<{
        writing: z.ZodObject<{
            weightPercent: z.ZodNumber;
            baseWeightPercent: z.ZodNumber;
            progressPercent: z.ZodNumber;
            points: z.ZodNumber;
            isActive: z.ZodBoolean;
            passedTextsCount: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>;
        reading: z.ZodObject<{
            weightPercent: z.ZodNumber;
            baseWeightPercent: z.ZodNumber;
            progressPercent: z.ZodNumber;
            points: z.ZodNumber;
            isActive: z.ZodBoolean;
            passedTextsCount: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>;
        vocabulary: z.ZodObject<{
            weightPercent: z.ZodNumber;
            baseWeightPercent: z.ZodNumber;
            progressPercent: z.ZodNumber;
            points: z.ZodNumber;
            isActive: z.ZodBoolean;
            passedTextsCount: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>;
    }, z.core.$strip>;
    verdict: z.ZodString;
    pendingVerdict: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<{
            INITIAL_CALIBRATION: "INITIAL_CALIBRATION";
            PERIODIC_CHECKPOINT: "PERIODIC_CHECKPOINT";
            LEVEL_UP_CHECK: "LEVEL_UP_CHECK";
        }>;
        previousLevel: z.ZodEnum<{
            A1: "A1";
            A2: "A2";
            B1: "B1";
            B2: "B2";
            C1: "C1";
            C2: "C2";
        }>;
        assessedCefr: z.ZodEnum<{
            A1: "A1";
            A2: "A2";
            B1: "B1";
            B2: "B2";
            C1: "C1";
            C2: "C2";
        }>;
        confidence: z.ZodEnum<{
            UNVERIFIED: "UNVERIFIED";
            PROVISIONAL: "PROVISIONAL";
            CONFIRMED: "CONFIRMED";
        }>;
        activeChannels: z.ZodArray<z.ZodEnum<{
            vocabulary: "vocabulary";
            writing: "writing";
            reading: "reading";
        }>>;
        verdictSummary: z.ZodString;
        createdAt: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
//# sourceMappingURL=progress.schema.d.ts.map