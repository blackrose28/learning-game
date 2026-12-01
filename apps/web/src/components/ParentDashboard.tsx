import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  getAllSkills,
  ANIMATION_SPEEDS,
  isAnimationSpeed,
  type AnimationSpeed,
  type Skill,
  loadParentDashboard,
  computeParentDashboardData,
  createSimulatedProfile,
  getDefaultStorage,
  unlockAllRewards,
  unlockAllWorldAreas,
  type ParentDashboardData,
  type PerformanceTrendStatus,
  type Attempt,
  type DailySession,
  type Operation,
  type SessionStorageAdapter,
} from '@math-archer/learning-engine';
import { useSafeAuth } from '../context/AuthContext';
import type { ChildPublicProfile, MathArcherApiClient } from '../api/client';
import { loadDisabledSkills, saveDisabledSkills } from '../skillPreferences';
import { loadAnimationSpeed, saveAnimationSpeed } from '../speedPreferences';
import { ReasoningPanel } from './ReasoningPanel';
import {
  ReasoningPerformanceSection,
  hydrateChildDashboardProgress,
} from './ReasoningPerformanceSection';
import './ParentDashboard.css';

export interface ParentDashboardProps {
  playerId?: string;
  apiClient?: MathArcherApiClient;
  storage?: SessionStorageAdapter;
  showDevTools?: boolean;
}

export const AVATAR_OPTIONS = [
  { id: 'archer-1', emoji: '🏹', label: 'Classic' },
  { id: 'archer-2', emoji: '🎯', label: 'Target' },
  { id: 'archer-fire', emoji: '🔥', label: 'Fire' },
  { id: 'archer-ice', emoji: '❄️', label: 'Ice' },
  { id: 'archer-wind', emoji: '💨', label: 'Wind' },
  { id: 'archer-earth', emoji: '🌿', label: 'Earth' },
];

export const GRADE_OPTIONS = ['Kindergarten', '1st Grade', '2nd Grade', '3rd Grade', '4th Grade'];

/** Display details for each operation in the comparison section. */
const OPERATION_META: Record<Operation, { label: string; slug: string; icon: string }> = {
  add: { label: 'Addition', slug: 'addition', icon: '➕' },
  subtract: { label: 'Subtraction', slug: 'subtraction', icon: '➖' },
  multiply: { label: 'Multiplication', slug: 'multiplication', icon: '✖️' },
  divide: { label: 'Division', slug: 'division', icon: '➗' },
};

function trendPillClass(status: PerformanceTrendStatus): string {
  return status === 'improving'
    ? 'trend-improving'
    : status === 'declining'
      ? 'trend-declining'
      : status === 'steady'
        ? 'trend-steady'
        : 'trend-insufficient';
}

function trendPillLabel(status: PerformanceTrendStatus): string {
  return status === 'improving'
    ? '↗️ Improving'
    : status === 'declining'
      ? '↘️ Declining'
      : status === 'steady'
        ? '➡️ Steady'
        : 'Need Data';
}

/**
 * Creates realistic sample data for previewing the parent dashboard
 * when no real attempts exist yet.
 */
function createRealisticSampleData(): ParentDashboardData {
  const simulatedProfile = createSimulatedProfile({
    playerId: 'sample-player',
    skills: {
      make_10: { level: 'strong', accuracy: 0.9, attempts: 30, averageResponseTimeMs: 2800 },
      basic_addition: {
        level: 'mastered',
        accuracy: 0.97,
        attempts: 35,
        averageResponseTimeMs: 1800,
      },
      cross_10_addition: {
        level: 'weak',
        accuracy: 0.51,
        recentAccuracy: 0.64,
        attempts: 28,
        averageResponseTimeMs: 4600,
      },
      basic_subtraction: {
        level: 'strong',
        accuracy: 0.89,
        attempts: 25,
        averageResponseTimeMs: 2500,
      },
      cross_10_subtraction: {
        level: 'developing',
        accuracy: 0.68,
        attempts: 24,
        averageResponseTimeMs: 5900,
        hintsUsed: 5,
      },
    },
    pairs: {
      '13 + 8': { attempts: 6, correct: 2, accuracy: 0.33, averageResponseTimeMs: 4800 },
      '17 - 9': { attempts: 5, correct: 2, accuracy: 0.4, averageResponseTimeMs: 5200 },
      '14 + 7': { attempts: 5, correct: 3, accuracy: 0.6, averageResponseTimeMs: 4900 },
      '16 - 8': { attempts: 6, correct: 4, accuracy: 0.67, averageResponseTimeMs: 4200 },
    },
  });

  const sessions: DailySession[] = [
    {
      id: 'session-m1',
      playerId: 'sample-player',
      date: '2026-09-12',
      arrowsAllowed: 50,
      arrowsUsed: 50,
      hits: 36,
      status: 'completed',
      startedAt: '2026-09-12T10:00:00.000Z',
    },
    {
      id: 'session-m2',
      playerId: 'sample-player',
      date: '2026-09-13',
      arrowsAllowed: 50,
      arrowsUsed: 50,
      hits: 39,
      status: 'completed',
      startedAt: '2026-09-13T10:00:00.000Z',
    },
    {
      id: 'session-m3',
      playerId: 'sample-player',
      date: '2026-09-14',
      arrowsAllowed: 50,
      arrowsUsed: 50,
      hits: 41,
      status: 'completed',
      startedAt: '2026-09-14T10:00:00.000Z',
    },
    {
      id: 'session-m4',
      playerId: 'sample-player',
      date: '2026-09-15',
      arrowsAllowed: 50,
      arrowsUsed: 50,
      hits: 43,
      status: 'completed',
      startedAt: '2026-09-15T10:00:00.000Z',
    },
    {
      id: 'session-m5',
      playerId: 'sample-player',
      date: '2026-09-16',
      arrowsAllowed: 50,
      arrowsUsed: 50,
      hits: 43,
      status: 'completed',
      startedAt: '2026-09-16T10:00:00.000Z',
    },
  ];

  // Attempts across multiple days and all four operations, so the sample
  // preview shows the per-operation trends (multiplication dipping).
  const attempts: Attempt[] = [];

  // Historical early attempts (Mon-Thu)
  for (let i = 0; i < 40; i++) {
    attempts.push({
      questionId: `hist_add_${i}`,
      operation: 'add',
      left: 7,
      right: 6,
      answer: 13,
      selectedAnswer: i % 4 === 0 ? 12 : 13,
      correct: i % 4 !== 0,
      responseTimeMs: 3800,
      skill: 'cross_10_addition',
      hintUsed: i % 8 === 0,
      timestamp: '2026-09-14T10:00:00.000Z',
    });
  }

  // Today's attempts (Fri 2026-09-16): 50 arrows, 43 hits (86% accuracy)
  // Addition: 30 attempts, 28 hits (93%)
  for (let i = 0; i < 30; i++) {
    const isCorrect = i !== 5 && i !== 18;
    attempts.push({
      questionId: `today_add_${i}`,
      operation: 'add',
      left: 8,
      right: 7,
      answer: 15,
      selectedAnswer: isCorrect ? 15 : 14,
      correct: isCorrect,
      responseTimeMs: 2200,
      skill: 'cross_10_addition',
      hintUsed: false,
      timestamp: '2026-09-16T14:00:00.000Z',
    });
  }

  // Subtraction: 20 attempts, 15 hits (75%)
  for (let i = 0; i < 20; i++) {
    const isCorrect = i >= 5;
    attempts.push({
      questionId: `today_sub_${i}`,
      operation: 'subtract',
      left: 17,
      right: 9,
      answer: 8,
      selectedAnswer: isCorrect ? 8 : 7,
      correct: isCorrect,
      responseTimeMs: 4800,
      skill: 'cross_10_subtraction',
      hintUsed: i < 3,
      timestamp: '2026-09-16T14:15:00.000Z',
    });
  }

  // Multiplication: 8/10 early (Sep 14), dipping to 4/10 today — the weakest trend
  for (let i = 0; i < 10; i++) {
    attempts.push({
      questionId: `hist_mul_${i}`,
      operation: 'multiply',
      left: 3,
      right: 4,
      answer: 12,
      selectedAnswer: i < 8 ? 12 : 13,
      correct: i < 8,
      responseTimeMs: 3600,
      skill: 'multiplication_below_10',
      hintUsed: false,
      timestamp: '2026-09-14T11:00:00.000Z',
    });
  }
  for (let i = 0; i < 10; i++) {
    attempts.push({
      questionId: `today_mul_${i}`,
      operation: 'multiply',
      left: 3,
      right: 4,
      answer: 12,
      selectedAnswer: i < 4 ? 12 : 13,
      correct: i < 4,
      responseTimeMs: 4200,
      skill: 'multiplication_below_10',
      hintUsed: i >= 8,
      timestamp: '2026-09-16T14:30:00.000Z',
    });
  }

  // Division: steady at 6/8 early and today
  for (let i = 0; i < 8; i++) {
    attempts.push({
      questionId: `hist_div_${i}`,
      operation: 'divide',
      left: 12,
      right: 3,
      answer: 4,
      selectedAnswer: i < 6 ? 4 : 5,
      correct: i < 6,
      responseTimeMs: 3400,
      skill: 'division_below_10',
      hintUsed: false,
      timestamp: '2026-09-14T11:15:00.000Z',
    });
  }
  for (let i = 0; i < 8; i++) {
    attempts.push({
      questionId: `today_div_${i}`,
      operation: 'divide',
      left: 12,
      right: 3,
      answer: 4,
      selectedAnswer: i < 6 ? 4 : 5,
      correct: i < 6,
      responseTimeMs: 3300,
      skill: 'division_below_10',
      hintUsed: false,
      timestamp: '2026-09-16T14:40:00.000Z',
    });
  }

  // Also include 3 systematic mistakes for 13 + 8 answering 20
  for (let i = 0; i < 3; i++) {
    attempts.push({
      questionId: `mistake_${i}`,
      operation: 'add',
      left: 13,
      right: 8,
      answer: 21,
      selectedAnswer: 20,
      correct: false,
      responseTimeMs: 4500,
      skill: 'cross_10_addition',
      hintUsed: false,
      timestamp: '2026-09-16T14:20:00.000Z',
    });
  }

  return computeParentDashboardData({
    playerId: 'sample-player',
    profile: simulatedProfile,
    sessions,
    attempts,
    date: '2026-09-16',
  });
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  playerId = 'player-local',
  apiClient,
  storage,
  showDevTools,
}) => {
  const isDev = showDevTools ?? true;
  const authContext = useSafeAuth();
  const activeApiClient = apiClient ?? authContext?.apiClient;
  const storageAdapter = storage ?? getDefaultStorage();

  const [useSample, setUseSample] = useState<boolean>(false);
  const [data, setData] = useState<ParentDashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<'today' | 'progress' | 'reasoning' | 'settings'>(
    'today'
  );
  const [selectedChildId, setSelectedChildId] = useState<string>(playerId);
  const [isHydrating, setIsHydrating] = useState<boolean>(false);
  const [isEnablingRewards, setIsEnablingRewards] = useState<boolean>(false);
  const [devActionFeedback, setDevActionFeedback] = useState<string | null>(null);
  const [showManageModal, setShowManageModal] = useState<boolean>(false);
  const [showAddChildModal, setShowAddChildModal] = useState<boolean>(false);
  const [editingChild, setEditingChild] = useState<ChildPublicProfile | null>(null);
  const [deletingChild, setDeletingChild] = useState<ChildPublicProfile | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  // Add form fields
  const [addName, setAddName] = useState<string>('');
  const [addPin, setAddPin] = useState<string>('');
  const [addAvatar, setAddAvatar] = useState<string>('archer-1');
  const [addGrade, setAddGrade] = useState<string>('1st Grade');

  // Edit form fields
  const [editName, setEditName] = useState<string>('');
  const [editPin, setEditPin] = useState<string>('');
  const [editAvatar, setEditAvatar] = useState<string>('archer-1');
  const [editGrade, setEditGrade] = useState<string>('1st Grade');
  const [removePin, setRemovePin] = useState<boolean>(false);

  // Change Parent PIN modal fields
  const [showChangePinModal, setShowChangePinModal] = useState<boolean>(false);
  const [currentPinInput, setCurrentPinInput] = useState<string>('');
  const [newPinInput, setNewPinInput] = useState<string>('');
  const [confirmPinInput, setConfirmPinInput] = useState<string>('');
  const [pinModalError, setPinModalError] = useState<string | null>(null);
  const [pinModalSuccess, setPinModalSuccess] = useState<string | null>(null);
  const [isUpdatingPin, setIsUpdatingPin] = useState<boolean>(false);

  const effectivePlayerId = selectedChildId || authContext?.activeChild?.id || playerId;
  const selectedChildObj = authContext?.availableChildren.find((c) => c.id === effectivePlayerId);

  const [localDisabledSkills, setLocalDisabledSkills] = useState<Skill[]>([]);
  const [isSavingSkills, setIsSavingSkills] = useState(false);
  const [skillFeedback, setSkillFeedback] = useState<string | null>(null);
  const disabledSkills = selectedChildObj?.disabledSkills ?? localDisabledSkills;
  useEffect(() => {
    setLocalDisabledSkills(loadDisabledSkills(effectivePlayerId, storageAdapter));
    setSkillFeedback(null);
  }, [effectivePlayerId, storageAdapter]);

  const [localAnimationSpeed, setLocalAnimationSpeed] = useState<AnimationSpeed>(() =>
    loadAnimationSpeed(effectivePlayerId, storageAdapter)
  );
  const [isSavingSpeed, setIsSavingSpeed] = useState(false);
  const [speedFeedback, setSpeedFeedback] = useState<string | null>(null);
  const animationSpeed = selectedChildObj?.animationSpeed ?? localAnimationSpeed;
  useEffect(() => {
    setLocalAnimationSpeed(loadAnimationSpeed(effectivePlayerId, storageAdapter));
    setSpeedFeedback(null);
  }, [effectivePlayerId, storageAdapter]);

  const changeAnimationSpeed = async (next: AnimationSpeed) => {
    const targetId = effectivePlayerId;
    setIsSavingSpeed(true);
    setSpeedFeedback(null);
    try {
      if (authContext) {
        await authContext.updateChild(targetId, { animationSpeed: next });
      } else if (activeApiClient) {
        await activeApiClient.updateChildProfile(targetId, { animationSpeed: next });
      }
      saveAnimationSpeed(targetId, next, storageAdapter);
      if (currentChildRef.current === targetId) {
        setLocalAnimationSpeed(next);
        setSpeedFeedback('Animation speed saved.');
      }
    } catch (err) {
      if (currentChildRef.current === targetId) {
        setSpeedFeedback(
          err instanceof Error ? err.message : 'Unable to save speed. Please try again.'
        );
      }
    } finally {
      setIsSavingSpeed(false);
    }
  };

  const toggleSkill = async (skill: Skill) => {
    const targetId = effectivePlayerId;
    const next = disabledSkills.includes(skill)
      ? disabledSkills.filter((s) => s !== skill)
      : [...disabledSkills, skill];
    if (next.length >= getAllSkills().length) return;
    setIsSavingSkills(true);
    setSkillFeedback(null);
    try {
      if (authContext) {
        await authContext.updateChild(targetId, { disabledSkills: next });
      } else if (activeApiClient) {
        await activeApiClient.updateChildProfile(targetId, { disabledSkills: next });
      }
      saveDisabledSkills(targetId, next, storageAdapter);
      if (currentChildRef.current === targetId) {
        setLocalDisabledSkills(next);
        setSkillFeedback('Practice skills saved.');
      }
    } catch (err) {
      if (currentChildRef.current === targetId)
        setSkillFeedback(
          err instanceof Error ? err.message : 'Unable to save skills. Please try again.'
        );
    } finally {
      setIsSavingSkills(false);
    }
  };

  const handleEnableAllRewards = async () => {
    setIsEnablingRewards(true);
    setDevActionFeedback(null);
    try {
      const updatedRewards = unlockAllRewards(effectivePlayerId, storageAdapter);
      unlockAllWorldAreas(effectivePlayerId, storageAdapter);

      if (activeApiClient) {
        try {
          await activeApiClient.updatePlayerRewards(updatedRewards, effectivePlayerId);
        } catch {
          // Gracefully fallback if offline
        }
      }

      const childName = selectedChildObj?.name || 'child profile';
      setDevActionFeedback(`🎁 All rewards, cosmetics & world realms unlocked for ${childName}!`);
      setTimeout(() => {
        setDevActionFeedback(null);
      }, 5000);
    } catch (err: unknown) {
      setDevActionFeedback(
        err instanceof Error ? `Failed: ${err.message}` : 'Failed to enable rewards'
      );
    } finally {
      setIsEnablingRewards(false);
    }
  };

  const prevPlayerIdRef = React.useRef(playerId);
  useEffect(() => {
    if (playerId !== prevPlayerIdRef.current) {
      prevPlayerIdRef.current = playerId;
      setSelectedChildId(playerId);
    }
  }, [playerId]);

  const currentChildRef = React.useRef(effectivePlayerId);
  useEffect(() => {
    currentChildRef.current = effectivePlayerId;
  }, [effectivePlayerId]);

  // Mirrors useSample so an in-flight hydration finishing after the user
  // toggles the sample preview cannot overwrite the sample data with live data.
  const useSampleRef = React.useRef(useSample);
  useEffect(() => {
    useSampleRef.current = useSample;
  }, [useSample]);

  const loadData = useCallback(() => {
    if (useSample) {
      setData(createRealisticSampleData());
    } else {
      const liveData = loadParentDashboard(effectivePlayerId, storageAdapter);
      setData(liveData);
    }
  }, [useSample, effectivePlayerId, storageAdapter]);

  const triggerHydration = useCallback(
    async (targetId: string) => {
      const canHydrate = Boolean(
        apiClient || (authContext && authContext.isAuthenticated) || activeApiClient?.getAuthToken()
      );

      if (!activeApiClient || !canHydrate || useSample) {
        return;
      }

      setIsHydrating(true);
      try {
        const res = await hydrateChildDashboardProgress(targetId, activeApiClient, storageAdapter);
        if (res.success && currentChildRef.current === targetId && !useSampleRef.current) {
          setData(loadParentDashboard(targetId, storageAdapter));
        }
      } catch {
        // Hydration errors handled gracefully without breaking UI
      } finally {
        if (currentChildRef.current === targetId) {
          setIsHydrating(false);
        }
      }
    },
    [activeApiClient, apiClient, authContext, storageAdapter, useSample]
  );

  useEffect(() => {
    loadData();
    if (!useSample) {
      triggerHydration(effectivePlayerId);
    }
  }, [loadData, effectivePlayerId, triggerHydration, useSample]);

  const toggleSample = () => {
    setUseSample((prev) => !prev);
  };

  const openAddChild = () => {
    setAddName('');
    setAddPin('');
    setAddAvatar('archer-1');
    setAddGrade('1st Grade');
    setModalError(null);
    setShowAddChildModal(true);
  };

  const handleAddChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !authContext) return;
    setModalError(null);
    try {
      const created = await authContext.addChild({
        name: addName.trim(),
        pin: addPin.trim() || undefined,
        avatar: addAvatar,
        grade: addGrade,
      });
      setSelectedChildId(created.id);
      setShowAddChildModal(false);
      loadData();
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Failed to add child profile');
    }
  };

  const openEditChild = (child: ChildPublicProfile) => {
    setEditingChild(child);
    setEditName(child.name);
    setEditPin('');
    setEditAvatar(child.avatar || 'archer-1');
    setEditGrade(child.grade || '1st Grade');
    setRemovePin(false);
    setModalError(null);
  };

  const handleEditChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChild || !editName.trim() || !authContext) return;
    setModalError(null);
    try {
      const pinUpdate = removePin ? '' : editPin.trim() ? editPin.trim() : undefined;
      await authContext.updateChild(editingChild.id, {
        name: editName.trim(),
        pin: pinUpdate,
        avatar: editAvatar,
        grade: editGrade,
      });
      setEditingChild(null);
      loadData();
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Failed to update child profile');
    }
  };

  const openDeleteChild = (child: ChildPublicProfile) => {
    setDeletingChild(child);
    setModalError(null);
  };

  const handleConfirmDeleteChild = async () => {
    if (!deletingChild || !authContext) return;
    setModalError(null);
    try {
      const targetId = deletingChild.id;
      await authContext.deleteChild(targetId);
      if (selectedChildId === targetId) {
        const remaining = authContext.availableChildren.filter((c) => c.id !== targetId);
        if (remaining.length > 0) {
          setSelectedChildId(remaining[0].id);
        }
      }
      setDeletingChild(null);
      loadData();
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Failed to delete child profile');
    }
  };

  const openChangePinModal = () => {
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setPinModalError(null);
    setPinModalSuccess(null);
    setShowChangePinModal(true);
  };

  const handleChangeParentPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authContext) return;
    setPinModalError(null);
    setPinModalSuccess(null);

    if (newPinInput.length !== 4) {
      setPinModalError('New PIN must be exactly 4 digits');
      return;
    }

    if (newPinInput !== confirmPinInput) {
      setPinModalError('New PIN and confirmation do not match');
      return;
    }

    setIsUpdatingPin(true);
    try {
      await authContext.changeParentPin(newPinInput, currentPinInput || undefined);
      setPinModalSuccess('Parent PIN successfully updated!');
      setCurrentPinInput('');
      setNewPinInput('');
      setConfirmPinInput('');
    } catch (err: unknown) {
      setPinModalError(err instanceof Error ? err.message : 'Failed to update parent PIN');
    } finally {
      setIsUpdatingPin(false);
    }
  };

  const chartHistory = useMemo(() => {
    if (!data?.trend.history || data.trend.history.length === 0) {
      return [];
    }
    // Take the last 7 recorded daily points
    return data.trend.history.slice(-7);
  }, [data]);

  if (!data) {
    return (
      <div className="parent-dashboard" data-testid="parent-dashboard-view">
        <p>Loading parent dashboard...</p>
      </div>
    );
  }

  const { today, operationComparison, skills, weakSkills, weakPairs, trend, recommendation } = data;

  // Today tab: one verdict line and the single thing needing attention, so a
  // parent gets the answer without skimming the detail tabs.
  const todayVerdict =
    today.sessionStatus === 'completed'
      ? `🎯 Daily goal reached — ${today.arrowsUsed} arrows done!`
      : today.arrowsUsed === 0
        ? 'No practice yet today.'
        : weakSkills.length > 0
          ? `Focus on ${weakSkills[0].name} — the weakest skill right now.`
          : trend.status === 'declining'
            ? 'Accuracy dipped lately — keep practicing.'
            : 'On track — keep going.';
  const attentionTarget = weakSkills[0]?.name ?? weakPairs[0]?.pairKey ?? null;

  return (
    <section className="parent-dashboard" data-testid="parent-dashboard-view">
      {/* Header */}
      <header className="dashboard-header">
        <div>
          <h2>👨‍👩‍👧 Parent Dashboard</h2>
          <p>
            Clear pedagogical insights into your child&apos;s daily practice, mastery, and growth.
          </p>
        </div>
        <div className="dashboard-actions">
          {isDev && (
            <button
              type="button"
              className="btn-secondary btn-dev-rewards"
              data-testid="enable-all-rewards-btn"
              onClick={handleEnableAllRewards}
              disabled={isEnablingRewards}
              title="Dev Mode: Unlock all cosmetics, achievements, world realms, and max level"
            >
              {isEnablingRewards ? '⏳ Unlocking...' : '🎁 Enable All Rewards'}
            </button>
          )}
          <button
            type="button"
            className={`btn-secondary ${useSample ? 'btn-sample' : ''}`}
            data-testid="toggle-sample-data-btn"
            onClick={toggleSample}
          >
            {useSample ? '📁 Switch to Real Data' : '✨ Preview Sample Data'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="refresh-dashboard-btn"
            disabled={isHydrating}
            onClick={() => {
              authContext?.refreshChildren();
              loadData();
              if (!useSample) {
                triggerHydration(effectivePlayerId);
              }
            }}
          >
            {isHydrating ? '⏳ Syncing...' : '🔄 Refresh'}
          </button>
          {authContext && (
            <button
              type="button"
              className="btn-secondary"
              data-testid="lock-parent-dashboard-btn"
              onClick={authContext.lockParent}
              style={{ borderColor: '#fca5a5', color: '#b91c1c', fontWeight: 700 }}
            >
              🔒 Lock Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Dev Action Feedback Toast */}
      {devActionFeedback && (
        <div
          className="dev-feedback-toast"
          data-testid="dev-action-feedback"
          role="status"
          aria-live="polite"
        >
          <span>{devActionFeedback}</span>
          <button
            type="button"
            className="close-feedback-btn"
            data-testid="close-dev-feedback-btn"
            onClick={() => setDevActionFeedback(null)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* Child Profile Switcher & Tenant Info */}
      {authContext && authContext.availableChildren && authContext.availableChildren.length > 0 && (
        <div
          data-testid="parent-child-switcher-bar"
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>Viewing Child:</span>
            {authContext.availableChildren.map((c) => {
              const isSelected = effectivePlayerId === c.id;
              const emoji = AVATAR_OPTIONS.find((a) => a.id === c.avatar)?.emoji || '🏹';
              return (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`select-child-btn-${c.id}`}
                  onClick={() => setSelectedChildId(c.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 20,
                    border: isSelected ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    background: isSelected ? '#eff6ff' : '#ffffff',
                    color: isSelected ? '#1d4ed8' : '#334155',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>{emoji}</span>
                  <span>{c.name}</span>
                </button>
              );
            })}

            {isHydrating && (
              <span
                data-testid="syncing-indicator"
                style={{
                  fontSize: 12,
                  color: '#2563eb',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  background: '#eff6ff',
                  borderRadius: 12,
                  border: '1px solid #bfdbfe',
                }}
              >
                <span>⏳</span> Syncing cloud data...
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              👨‍👩‍👧 Account: <strong>{authContext.parentUser?.name || 'Demo Parent'}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Dashboard tabs: Today answers the question, the other tabs hold the detail. */}
      <div className="dashboard-tabs" role="tablist" aria-label="Parent dashboard sections">
        <button
          type="button"
          role="tab"
          className="dashboard-tab"
          data-testid="dashboard-tab-today"
          aria-selected={activeTab === 'today'}
          onClick={() => setActiveTab('today')}
        >
          ☀️ Today
        </button>
        <button
          type="button"
          role="tab"
          className="dashboard-tab"
          data-testid="dashboard-tab-progress"
          aria-selected={activeTab === 'progress'}
          onClick={() => setActiveTab('progress')}
        >
          📈 Progress
        </button>
        <button
          type="button"
          role="tab"
          className="dashboard-tab"
          data-testid="dashboard-tab-reasoning"
          aria-selected={activeTab === 'reasoning'}
          onClick={() => setActiveTab('reasoning')}
        >
          🧠 Reasoning
        </button>
        <button
          type="button"
          role="tab"
          className="dashboard-tab"
          data-testid="dashboard-tab-settings"
          aria-selected={activeTab === 'settings'}
          onClick={() => setActiveTab('settings')}
        >
          ⚙️ Settings
        </button>
      </div>

      {activeTab === 'today' && (
        <>
          <div className="today-verdict" data-testid="today-verdict" role="status">
            {todayVerdict}
          </div>
          <div className="metrics-row" data-testid="today-metrics-row">
            <div className="metric-card" data-testid="today-arrows-card">
              <span className="metric-label">Today&apos;s Arrows</span>
              <span className="metric-val" data-testid="today-arrows-metric">
                {today.arrowsUsed} / {today.arrowsAllowed}
              </span>
              <div className="arrow-progress-container">
                <div
                  className="arrow-progress-fill"
                  style={{
                    width: `${Math.min(100, Math.round((today.arrowsUsed / (today.arrowsAllowed || 50)) * 100))}%`,
                  }}
                />
              </div>
              <span className="metric-sub">
                {today.arrowsRemaining > 0
                  ? `${today.arrowsRemaining} arrows left today`
                  : '🎯 50 arrows complete!'}
                {today.missionArrows > 0 && (
                  <span data-testid="today-mission-arrows">
                    {` (${today.missionArrows} reasoning mission${today.missionArrows === 1 ? '' : 's'}, not in arithmetic accuracy)`}
                  </span>
                )}
              </span>
            </div>
            <div className="metric-card" data-testid="today-accuracy-card">
              <span className="metric-label">Accuracy Today</span>
              <span className="metric-val" data-testid="today-accuracy-metric">
                {today.attemptsCount > 0 ? `${Math.round(today.accuracy * 100)}%` : '—'}
              </span>
              <span className="metric-sub">
                {today.attemptsCount > 0
                  ? `${today.hitsCount} hits today`
                  : 'No arrows shot yet today'}
              </span>
            </div>
            <div className="metric-card" data-testid="today-attention-card">
              <span className="metric-label">Needs Attention</span>
              <span className="metric-val" data-testid="today-attention-metric">
                {attentionTarget ?? 'All on track 🎉'}
              </span>
              <span className="metric-sub">
                {weakSkills.length > 0
                  ? `${weakSkills.length} skill${weakSkills.length === 1 ? '' : 's'} to practice`
                  : weakPairs.length > 0
                    ? `${weakPairs.length} problem pair${weakPairs.length === 1 ? '' : 's'} to review`
                    : 'Nothing needs work right now'}
              </span>
            </div>
          </div>
        </>
      )}

      {activeTab === 'settings' && (
        <>
          <section className="dashboard-section" data-testid="profiles-section">
            <div className="section-header">
              <h3>👨‍👩‍👧 Child Profiles</h3>
            </div>
            <div className="profiles-actions">
              {selectedChildObj && (
                <button
                  type="button"
                  className="btn-secondary"
                  data-testid="quick-edit-child-btn"
                  onClick={() => openEditChild(selectedChildObj)}
                >
                  ✏️ Edit {selectedChildObj.name}
                </button>
              )}
              <button
                type="button"
                className="btn-secondary"
                data-testid="manage-profiles-btn"
                onClick={() => setShowManageModal(true)}
              >
                ⚙️ Manage Profiles
              </button>
              <button
                type="button"
                className="btn-secondary"
                data-testid="add-child-profile-btn"
                onClick={openAddChild}
              >
                + Add Child
              </button>
              <button
                type="button"
                className="btn-secondary"
                data-testid="change-parent-pin-btn"
                onClick={openChangePinModal}
              >
                🔒 Change Parent PIN
              </button>
            </div>
          </section>

          <section className="practice-skills-panel" aria-labelledby="animation-speed-title">
            <h2 id="animation-speed-title">Animation speed</h2>
            <p>
              Choose how quickly arrows, spells, and other projectiles fly for{' '}
              {selectedChildObj?.name || 'this child'}, and how soon the next question appears.
            </p>
            <label className="animation-speed-control">
              Speed
              <select
                aria-label="Animation speed"
                value={animationSpeed}
                disabled={useSample || isSavingSpeed || isHydrating || isSavingSkills}
                onChange={(event) => {
                  const value = event.target.value;
                  if (isAnimationSpeed(value)) void changeAnimationSpeed(value);
                }}
              >
                {Object.entries(ANIMATION_SPEEDS).map(([value, preset]) => (
                  <option key={value} value={value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </label>
            {useSample && <p>Switch to real data to change animation speed.</p>}
            {speedFeedback && <p role="status">{speedFeedback}</p>}
          </section>

          <section className="practice-skills-panel" aria-labelledby="practice-skills-title">
            <h2 id="practice-skills-title">Practice skills</h2>
            <p>
              Turn off mastered skills for {selectedChildObj?.name || 'this child'}. Progress is
              kept, and you can turn them back on anytime. Keep at least one skill on.
            </p>
            <div className="practice-skills-list">
              {getAllSkills().map((skill) => {
                const enabled = !disabledSkills.includes(skill.id);
                return (
                  <label key={skill.id} className="practice-skill-row">
                    <span>
                      <strong>{skill.name}</strong>
                      <small>{skill.description}</small>
                    </span>
                    <span className="practice-skill-control">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label={skill.name}
                        checked={enabled}
                        disabled={
                          useSample ||
                          isSavingSkills ||
                          isSavingSpeed ||
                          isHydrating ||
                          (enabled && disabledSkills.length === getAllSkills().length - 1)
                        }
                        onChange={() => void toggleSkill(skill.id)}
                      />
                      {enabled ? 'On' : 'Off'}
                    </span>
                  </label>
                );
              })}
            </div>
            {useSample && <p>Switch to real data to change practice skills.</p>}
            {skillFeedback && <p role="status">{skillFeedback}</p>}
          </section>

          <ReasoningPanel
            key={effectivePlayerId}
            playerId={effectivePlayerId}
            settings={selectedChildObj?.reasoningSettings}
            storage={storageAdapter}
            api={activeApiClient ?? undefined}
            preview={useSample}
            busy={isSavingSkills || isSavingSpeed || isHydrating}
            update={
              authContext
                ? (settings) =>
                    authContext.updateChild(effectivePlayerId, { reasoningSettings: settings })
                : activeApiClient
                  ? async (settings) =>
                      (
                        await activeApiClient.updateChildProfile(effectivePlayerId, {
                          reasoningSettings: settings,
                        })
                      ).child
                  : undefined
            }
          />
        </>
      )}

      {/* Manage Profiles Modal */}
      {showManageModal && (
        <div className="child-picker-overlay" data-testid="manage-children-modal">
          <div className="child-picker-modal" style={{ maxWidth: 540, textAlign: 'left' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: 18,
                  color: '#111827',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                ⚙️ Manage Child Profiles
              </h3>
              <button
                type="button"
                data-testid="close-manage-children-btn"
                onClick={() => setShowManageModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 18,
                  cursor: 'pointer',
                  color: '#6b7280',
                }}
              >
                ✕
              </button>
            </div>

            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
              Add children, update names and grade levels, manage or remove 4-digit passcodes, and
              delete profiles.
            </p>

            <div className="child-manage-list" data-testid="child-manage-list">
              {authContext?.availableChildren.map((child) => {
                const emoji = AVATAR_OPTIONS.find((a) => a.id === child.avatar)?.emoji || '🏹';
                return (
                  <div
                    key={child.id}
                    className="child-manage-item"
                    data-testid={`child-manage-row-${child.id}`}
                  >
                    <div className="child-manage-info">
                      <div className="child-manage-avatar">{emoji}</div>
                      <div className="child-manage-details">
                        <h4>{child.name}</h4>
                        <div className="child-manage-meta">
                          <span>{child.grade}</span>
                          <span className={`pin-badge ${child.hasPin ? 'pin-locked' : 'pin-open'}`}>
                            {child.hasPin ? '🔒 PIN Protected' : '🔓 No PIN'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="child-manage-actions">
                      <button
                        type="button"
                        data-testid={`edit-child-btn-${child.id}`}
                        onClick={() => openEditChild(child)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 6,
                          border: '1px solid #d1d5db',
                          background: '#fff',
                          color: '#374151',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        data-testid={`delete-child-btn-${child.id}`}
                        onClick={() => openDeleteChild(child)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 6,
                          border: '1px solid #fca5a5',
                          background: '#fff5f5',
                          color: '#dc2626',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 20,
              }}
            >
              <button
                type="button"
                data-testid="manage-add-child-btn"
                onClick={openAddChild}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px dashed #2563eb',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                + Add Another Child
              </button>
              <button
                type="button"
                data-testid="done-manage-children-btn"
                onClick={() => setShowManageModal(false)}
                style={{
                  padding: '8px 18px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#2563eb',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>

            <div
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                  Parent Security PIN
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  Protect access to this dashboard with a 4-digit code.
                </div>
              </div>
              <button
                type="button"
                data-testid="manage-change-parent-pin-btn"
                onClick={() => {
                  setShowManageModal(false);
                  openChangePinModal();
                }}
                style={{
                  padding: '6px 14px',
                  borderRadius: 6,
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#1e293b',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🔒 Change PIN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Child Modal */}
      {showAddChildModal && (
        <div className="child-picker-overlay" data-testid="add-child-modal">
          <div className="child-picker-modal" style={{ maxWidth: 440, textAlign: 'left' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 18, color: '#111827' }}>
              Add Child Profile
            </h3>

            {modalError && (
              <div className="modal-error-banner" data-testid="add-child-error">
                {modalError}
              </div>
            )}

            <form onSubmit={handleAddChildSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  Child Name *
                </label>
                <input
                  type="text"
                  data-testid="new-child-name-input"
                  required
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="e.g. Leo"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  Grade Level
                </label>
                <select
                  data-testid="new-child-grade-select"
                  value={addGrade}
                  onChange={(e) => setAddGrade(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    background: '#fff',
                    boxSizing: 'border-box',
                  }}
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  Choose Avatar
                </label>
                <div className="avatar-selector-grid" data-testid="new-child-avatar-grid">
                  {AVATAR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`avatar-option-${opt.id}`}
                      className={`avatar-selector-btn ${addAvatar === opt.id ? 'selected' : ''}`}
                      onClick={() => setAddAvatar(opt.id)}
                    >
                      <span style={{ fontSize: 16 }}>{opt.emoji}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  4-Digit PIN / Passcode (Optional)
                </label>
                <input
                  type="text"
                  data-testid="new-child-pin-input"
                  maxLength={4}
                  value={addPin}
                  onChange={(e) => setAddPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 1234 (leave blank for quick start)"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    boxSizing: 'border-box',
                  }}
                />
                <span style={{ fontSize: 12, color: '#64748b', display: 'block', marginTop: 4 }}>
                  If left blank, child can start without entering a passcode.
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                <button
                  type="button"
                  data-testid="cancel-add-child-btn"
                  onClick={() => setShowAddChildModal(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    background: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="save-new-child-btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#2563eb',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Create Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Child Modal */}
      {editingChild && (
        <div className="child-picker-overlay" data-testid="edit-child-modal">
          <div className="child-picker-modal" style={{ maxWidth: 440, textAlign: 'left' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 18, color: '#111827' }}>
              Edit Child Profile: {editingChild.name}
            </h3>

            {modalError && (
              <div className="modal-error-banner" data-testid="edit-child-error">
                {modalError}
              </div>
            )}

            <form onSubmit={handleEditChildSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  Child Name *
                </label>
                <input
                  type="text"
                  data-testid="edit-child-name-input"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  Grade Level
                </label>
                <select
                  data-testid="edit-child-grade-select"
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    background: '#fff',
                    boxSizing: 'border-box',
                  }}
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  Choose Avatar
                </label>
                <div className="avatar-selector-grid" data-testid="edit-child-avatar-grid">
                  {AVATAR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`edit-avatar-option-${opt.id}`}
                      className={`avatar-selector-btn ${editAvatar === opt.id ? 'selected' : ''}`}
                      onClick={() => setEditAvatar(opt.id)}
                    >
                      <span style={{ fontSize: 16 }}>{opt.emoji}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  marginBottom: 14,
                  background: '#f8fafc',
                  padding: 12,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                }}
              >
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  4-Digit PIN / Passcode
                </label>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                  Status:{' '}
                  {editingChild.hasPin ? '🔒 Currently PIN Protected' : '🔓 Currently No PIN'}
                </div>
                {!removePin && (
                  <input
                    type="text"
                    data-testid="edit-child-pin-input"
                    maxLength={4}
                    value={editPin}
                    onChange={(e) => setEditPin(e.target.value.replace(/\D/g, ''))}
                    placeholder={
                      editingChild.hasPin
                        ? 'Enter new PIN (or leave empty to keep current)'
                        : 'Enter 4-digit PIN'
                    }
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid #d1d5db',
                      boxSizing: 'border-box',
                      marginBottom: 8,
                    }}
                  />
                )}
                {editingChild.hasPin && (
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      color: '#374151',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      data-testid="remove-child-pin-checkbox"
                      checked={removePin}
                      onChange={(e) => setRemovePin(e.target.checked)}
                    />
                    Remove PIN requirement (allow 1-click start without PIN)
                  </label>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                <button
                  type="button"
                  data-testid="cancel-edit-child-btn"
                  onClick={() => setEditingChild(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    background: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="save-edit-child-btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#2563eb',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Child Confirmation Dialog */}
      {deletingChild && (
        <div className="child-picker-overlay" data-testid="delete-child-modal">
          <div className="child-picker-modal" style={{ maxWidth: 420, textAlign: 'left' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 18, color: '#b91c1c' }}>
              Delete Child Profile?
            </h3>

            {modalError && (
              <div className="modal-error-banner" data-testid="delete-child-error">
                {modalError}
              </div>
            )}

            <div className="delete-warning-box">
              ⚠️ Are you sure you want to delete <strong>{deletingChild.name}</strong>? This action
              cannot be undone. All recorded attempts, accuracy statistics, and practice history for{' '}
              {deletingChild.name} will be permanently deleted.
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button
                type="button"
                data-testid="cancel-delete-child-btn"
                onClick={() => setDeletingChild(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px solid #d1d5db',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="confirm-delete-child-btn"
                onClick={handleConfirmDeleteChild}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#dc2626',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Yes, Delete Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Parent PIN Modal */}
      {showChangePinModal && (
        <div className="child-picker-overlay" data-testid="change-parent-pin-modal">
          <div className="child-picker-modal" style={{ maxWidth: 440, textAlign: 'left' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 18, color: '#111827' }}>
                🔒 Change Parent PIN Code
              </h3>
              <button
                type="button"
                data-testid="close-change-pin-btn"
                onClick={() => setShowChangePinModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 18,
                  cursor: 'pointer',
                  color: '#6b7280',
                }}
              >
                ✕
              </button>
            </div>

            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
              Enter your current PIN and choose a new 4-digit code to protect the Parent Dashboard.
            </p>

            {pinModalError && (
              <div className="modal-error-banner" data-testid="change-pin-error">
                {pinModalError}
              </div>
            )}

            {pinModalSuccess && (
              <div className="modal-success-banner" data-testid="change-pin-success">
                {pinModalSuccess}
              </div>
            )}

            <form onSubmit={handleChangeParentPinSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#374151',
                    marginBottom: 4,
                  }}
                >
                  Current PIN
                </label>
                <input
                  type="password"
                  data-testid="current-parent-pin-input"
                  value={currentPinInput}
                  onChange={(e) => setCurrentPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter current 4-digit PIN"
                  maxLength={4}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 16,
                    letterSpacing: 4,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#374151',
                    marginBottom: 4,
                  }}
                >
                  New 4-Digit PIN
                </label>
                <input
                  type="password"
                  data-testid="new-parent-pin-input"
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter new 4-digit PIN"
                  maxLength={4}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 16,
                    letterSpacing: 4,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#374151',
                    marginBottom: 4,
                  }}
                >
                  Confirm New PIN
                </label>
                <input
                  type="password"
                  data-testid="confirm-parent-pin-input"
                  value={confirmPinInput}
                  onChange={(e) => setConfirmPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Re-enter new 4-digit PIN"
                  maxLength={4}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 16,
                    letterSpacing: 4,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  data-testid="cancel-change-pin-btn"
                  onClick={() => setShowChangePinModal(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    background: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  {pinModalSuccess ? 'Close' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  data-testid="save-parent-pin-btn"
                  disabled={
                    isUpdatingPin || newPinInput.length !== 4 || confirmPinInput.length !== 4
                  }
                  style={{
                    padding: '8px 18px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#2563eb',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                    opacity:
                      isUpdatingPin || newPinInput.length !== 4 || confirmPinInput.length !== 4
                        ? 0.6
                        : 1,
                  }}
                >
                  {isUpdatingPin ? 'Updating...' : 'Update PIN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {useSample && (
        <div
          style={{
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 8,
            padding: '10px 14px',
            marginBottom: 20,
            fontSize: 13,
            color: '#1e40af',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
          data-testid="sample-data-banner"
        >
          <span>
            💡 <strong>Preview Mode:</strong> Displaying realistic practice data with 5 daily
            sessions, {data.overall.totalAttempts} attempts, and targeted focus areas.
          </span>
          <button
            type="button"
            onClick={() => setUseSample(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#1d4ed8',
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Close Preview
          </button>
        </div>
      )}

      {activeTab === 'progress' && (
        <>
          {/* Two Column Grid: Operations Comparison + Trend Chart */}
          <div className="dashboard-grid-2col">
            {/* Operation Comparison (Question 3) */}
            <section className="dashboard-section" data-testid="operation-comparison-section">
              <div className="section-header">
                <h3>⚖️ Operation Comparison</h3>
                <span
                  className={`badge ${
                    operationComparison.weakerOperation === 'equal' ||
                    operationComparison.weakerOperation === 'insufficient_data'
                      ? 'badge-strong'
                      : 'badge-weak'
                  }`}
                >
                  {operationComparison.weakerOperation === 'equal'
                    ? 'Balanced'
                    : operationComparison.weakerOperation === 'insufficient_data'
                      ? 'Analyzing'
                      : `${operationComparison.weakerOperation.toUpperCase()} WEAKER`}
                </span>
              </div>

              <div className="operation-comparison-container">
                <div className="operation-cards">
                  {operationComparison.operations
                    .filter((op) => op.attempts > 0)
                    .map((op) => (
                      <div
                        key={op.operation}
                        className={`op-box ${op.isWeakest ? 'weaker' : 'stronger'}`}
                        data-testid={`${OPERATION_META[op.operation].slug}-op-box`}
                      >
                        <div className="op-title">
                          {OPERATION_META[op.operation].icon} {OPERATION_META[op.operation].label}
                        </div>
                        <div
                          className="op-acc"
                          data-testid={`${OPERATION_META[op.operation].slug}-accuracy-metric`}
                        >
                          {Math.round(op.accuracy * 100)}%
                        </div>
                        <div className="op-sub">
                          {op.correct} / {op.attempts} correct
                        </div>
                      </div>
                    ))}
                  {operationComparison.operations.every((op) => op.attempts === 0) && (
                    <div className="op-sub">No practice yet — play to compare operations.</div>
                  )}
                </div>

                <div
                  className={`comparison-banner ${
                    operationComparison.weakerOperation === 'equal'
                      ? 'balanced'
                      : operationComparison.weakerOperation === 'insufficient_data'
                        ? 'neutral'
                        : 'warning'
                  }`}
                  data-testid="operation-comparison-banner"
                >
                  <span>{operationComparison.summary}</span>
                </div>
              </div>
            </section>

            {/* Historical Chart & Improvement (Question 6) */}
            <section className="dashboard-section" data-testid="historical-chart-section">
              <div className="section-header">
                <h3>📈 Improvement & History</h3>
                <span
                  className={`trend-pill ${trendPillClass(trend.status)}`}
                  data-testid="trend-status-pill"
                >
                  {trendPillLabel(trend.status)}
                </span>
              </div>

              <div className="chart-container">
                {chartHistory.length === 0 ? (
                  <p style={{ color: '#6b7280', fontSize: 13, margin: '20px 0' }}>
                    No daily session history yet. Shoot arrows in Game Screen to populate daily
                    progress!
                  </p>
                ) : (
                  <div className="chart-bars" data-testid="history-chart-bars">
                    {chartHistory.map((point) => {
                      const accPercent = Math.round(point.accuracy * 100);
                      const isHigh = accPercent >= 80;
                      const isLow = accPercent < 65;
                      return (
                        <div
                          key={point.date}
                          className="chart-bar-group"
                          data-testid={`chart-bar-${point.date}`}
                        >
                          <span className="chart-bar-val">{accPercent}%</span>
                          <div
                            className={`chart-bar ${isHigh ? 'high' : isLow ? 'low' : ''}`}
                            style={{ height: `${Math.max(8, accPercent)}%` }}
                            title={`${point.date} (${point.dayOfWeek}): ${accPercent}% accuracy (${point.arrowsUsed} arrows)`}
                          />
                          <span className="chart-bar-label">{point.dayOfWeek}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <p
                  style={{ fontSize: 13, color: '#4b5563', margin: '6px 0 0' }}
                  data-testid="trend-summary-text"
                >
                  {trend.summary}
                </p>

                {/* Per-operation trends: the blended line above can hide a dip
                    in one operation behind gains in another. */}
                {(trend.operationTrends ?? []).some((t) => t.attempts > 0) && (
                  <div className="operation-trends" data-testid="operation-trends">
                    {(trend.operationTrends ?? [])
                      .filter((t) => t.isWeakestTrend)
                      .map((t) => (
                        <div
                          key={t.operation}
                          className="comparison-banner warning"
                          data-testid="weakest-trend-callout"
                        >
                          <span>⚠️ Weakest trend — {t.summary}</span>
                        </div>
                      ))}
                    {(trend.operationTrends ?? [])
                      .filter((t) => t.attempts > 0)
                      .map((t) => {
                        const meta = OPERATION_META[t.operation];
                        return (
                          <div
                            key={t.operation}
                            className={`op-trend-row ${t.isWeakestTrend ? 'weakest' : ''}`}
                            data-testid={`${meta.slug}-trend-row`}
                          >
                            <div className="op-trend-header">
                              <span className="op-trend-title">
                                {meta.icon} {meta.label}
                              </span>
                              <span className={`trend-pill ${trendPillClass(t.status)}`}>
                                {trendPillLabel(t.status)}
                              </span>
                            </div>
                            <div className="op-trend-bars" data-testid={`${meta.slug}-trend-bars`}>
                              {chartHistory.map((point) => {
                                const dayOp = (point.operations ?? []).find(
                                  (o) => o.operation === t.operation
                                );
                                if (!dayOp) {
                                  return (
                                    <div
                                      key={point.date}
                                      className="op-trend-bar-slot"
                                      title={`${point.date} (${point.dayOfWeek}): no ${meta.label.toLowerCase()} practice`}
                                    >
                                      <div className="op-trend-bar empty" />
                                      <span className="chart-bar-label">{point.dayOfWeek}</span>
                                    </div>
                                  );
                                }
                                const accPercent = Math.round(dayOp.accuracy * 100);
                                return (
                                  <div
                                    key={point.date}
                                    className="op-trend-bar-slot"
                                    data-testid={`${meta.slug}-trend-bar-${point.date}`}
                                  >
                                    <div
                                      className={`op-trend-bar ${
                                        accPercent >= 80 ? 'high' : accPercent < 65 ? 'low' : ''
                                      }`}
                                      style={{ height: `${Math.max(8, accPercent)}%` }}
                                      title={`${point.date} (${point.dayOfWeek}): ${meta.label} ${accPercent}% (${dayOp.hits}/${dayOp.attempts})`}
                                    />
                                    <span className="chart-bar-label">{point.dayOfWeek}</span>
                                  </div>
                                );
                              })}
                            </div>
                            <p className="op-trend-summary">{t.summary}</p>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Weak Combinations Grid (Question 5) */}
          <section className="dashboard-section" data-testid="weak-pairs-section">
            <div className="section-header">
              <h3>🧩 Problematic Number Combinations</h3>
              <span style={{ fontSize: 13, color: '#6b7280' }}>
                {weakPairs.length} combination{weakPairs.length === 1 ? '' : 's'} with &lt; 75%
                accuracy
              </span>
            </div>

            {weakPairs.length === 0 ? (
              <p
                style={{ color: '#6b7280', fontSize: 14, margin: 0 }}
                data-testid="no-weak-pairs-msg"
              >
                🎉 Great job! No problematic number combinations recorded yet.
              </p>
            ) : (
              <div className="weak-pairs-grid" data-testid="weak-pairs-grid">
                {weakPairs.map((pair) => (
                  <div
                    key={pair.pairKey}
                    className="weak-pair-card"
                    data-testid={`weak-pair-${pair.pairKey.replace(/\s+/g, '')}`}
                  >
                    <div className="pair-expression">
                      {pair.pairKey} = {pair.expectedAnswer}
                    </div>
                    <div className="pair-stat">
                      <strong>{Math.round(pair.accuracy * 100)}%</strong> accuracy ({pair.correct}/
                      {pair.attempts})
                    </div>
                    <div className="pair-stat" style={{ color: '#b91c1c' }}>
                      Missed {pair.misses} time{pair.misses === 1 ? '' : 's'}
                    </div>
                    {pair.systematicMistake && (
                      <div
                        className="pair-mistake"
                        data-testid={`systematic-mistake-${pair.pairKey.replace(/\s+/g, '')}`}
                      >
                        Often answered: <strong>{pair.systematicMistake.wrongAnswer}</strong>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Skills Breakdown Table (Question 4) */}
          <section className="dashboard-section" data-testid="skills-breakdown-section">
            <div className="section-header">
              <h3>🎯 Curriculum Skill Breakdown</h3>
              <span style={{ fontSize: 13, color: '#6b7280' }}>
                {weakSkills.length > 0 ? (
                  <span style={{ color: '#dc2626', fontWeight: 600 }}>
                    ⚠️ {weakSkills.length} skill{weakSkills.length === 1 ? '' : 's'} need
                    reinforcement
                  </span>
                ) : (
                  <span style={{ color: '#059669', fontWeight: 600 }}>
                    ✓ All practiced skills on track
                  </span>
                )}
              </span>
            </div>

            <div className="skills-list" data-testid="skills-list">
              {skills.map((s) => {
                const accPercent = Math.round(s.accuracy * 100);
                return (
                  <div
                    key={s.skillId}
                    className={`skill-row ${s.isWeak ? 'weak' : s.masteryLevel === 'mastered' ? 'mastered' : ''}`}
                    data-testid={`skill-row-${s.skillId}`}
                  >
                    <div className="skill-info">
                      <div className="skill-name">
                        <span>{s.name}</span>
                        <span
                          className={`badge badge-${s.masteryLevel}`}
                          data-testid={`mastery-badge-${s.skillId}`}
                        >
                          {s.masteryLevel}
                        </span>
                      </div>
                      <div className="skill-meta">
                        {s.attempts > 0 ? (
                          <>
                            {s.correct} of {s.attempts} correct • Avg speed:{' '}
                            {(s.averageResponseTimeMs / 1000).toFixed(1)}s
                            {s.hintsUsed > 0 &&
                              ` • ${s.hintsUsed} hint${s.hintsUsed === 1 ? '' : 's'}`}
                          </>
                        ) : (
                          <span style={{ color: '#9ca3af' }}>Not practiced yet</span>
                        )}
                      </div>
                    </div>

                    <div className="skill-metrics">
                      <span className="skill-acc">{s.attempts > 0 ? `${accPercent}%` : '—'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {activeTab === 'reasoning' && (
        <>
          {/* Vietnamese Reasoning Performance Section */}
          <ReasoningPerformanceSection
            playerId={effectivePlayerId}
            child={selectedChildObj}
            storage={storageAdapter}
            preview={useSample}
          />
        </>
      )}

      {/* Today's Focus & Recommendation (Task 5.3) */}
      {activeTab === 'today' && recommendation && (
        <section className="focus-card" data-testid="focus-recommendation-section">
          <div className="focus-header-row">
            <h3 className="focus-kicker" data-testid="todays-focus-header">
              🎯 Today&apos;s focus
            </h3>
            <span className="focus-action-pill" data-testid="focus-action-pill">
              {recommendation.action.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="focus-skill-title" data-testid="todays-focus-skill">
            {recommendation.skillName || recommendation.headline}
          </div>

          <div className="focus-body-grid">
            {/* Why section */}
            <div className="focus-why-section" data-testid="recommendation-why-section">
              <h4 className="focus-section-label">Why:</h4>
              <ul className="focus-why-list" data-testid="focus-why-list">
                {recommendation.why && recommendation.why.length > 0 ? (
                  recommendation.why.map((reason, i) => (
                    <li key={i} data-testid={`why-item-${i}`} className="focus-why-item">
                      {reason}
                    </li>
                  ))
                ) : (
                  <li className="focus-why-item">{recommendation.explanation}</li>
                )}
              </ul>
            </div>

            {/* Practice section */}
            <div className="focus-practice-section" data-testid="recommendation-practice-section">
              <h4 className="focus-section-label">Practice:</h4>
              <div className="focus-pairs" data-testid="focus-pairs-list">
                {recommendation.suggestedPairs.map((p, i) => (
                  <span key={i} className="focus-pair-tag" data-testid={`suggested-pair-${i}`}>
                    <span className="practice-pair-text" data-testid={`practice-pair-${i}`}>
                      {p}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Verifiable Data Trace Section */}
          {recommendation.dataTrace && (
            <div className="focus-data-trace" data-testid="recommendation-data-trace">
              <div className="data-trace-header">
                <span className="data-trace-badge">🔍 Verifiable Data Trace</span>
                <span className="data-trace-guarantee">
                  Traced 100% to recorded data • Zero mystery AI guessing
                </span>
              </div>
              <div className="data-trace-audit" data-testid="data-trace-audit-statement">
                {recommendation.dataTrace.auditStatement}
              </div>
              <div className="data-trace-stats">
                <span className="trace-stat-chip">
                  Recorded Attempts: <strong>{recommendation.dataTrace.totalAttempts}</strong>
                </span>
                <span className="trace-stat-chip">
                  Recent:{' '}
                  <strong>{Math.round(recommendation.dataTrace.recentAccuracy * 100)}%</strong> (
                  {recommendation.dataTrace.recentAttemptsCount} attempts)
                </span>
                <span className="trace-stat-chip">
                  Previous:{' '}
                  <strong>{Math.round(recommendation.dataTrace.previousAccuracy * 100)}%</strong> (
                  {recommendation.dataTrace.previousAttemptsCount} attempts)
                </span>
                {recommendation.dataTrace.averageResponseTimeMs > 0 && (
                  <span className="trace-stat-chip">
                    Speed:{' '}
                    <strong>
                      {(recommendation.dataTrace.averageResponseTimeMs / 1000).toFixed(1)}s
                    </strong>
                  </span>
                )}
                {recommendation.dataTrace.recordedWeakPairs &&
                  recommendation.dataTrace.recordedWeakPairs.length > 0 && (
                    <span className="trace-stat-chip">
                      Problem Pairs:{' '}
                      <strong>
                        {recommendation.dataTrace.recordedWeakPairs
                          .map((p) => p.pairKey)
                          .join(', ')}
                      </strong>
                    </span>
                  )}
              </div>
            </div>
          )}
        </section>
      )}
    </section>
  );
};
