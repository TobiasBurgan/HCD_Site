import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { FitnessGoal, FitnessLevel } from '../context/UserContext';
import { useUser } from '../context/UserContext'
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import { Target, Zap, Accessibility, ChevronRight } from 'lucide-react';

export function OnboardingScreen() {
  const navigate = useNavigate();
  const { userData, updateUserData } = useUser();
  const [step, setStep] = useState(1);
  const [selectedGoal, setSelectedGoal] = useState<FitnessGoal | undefined>(userData.goal);
  const [selectedLevel, setSelectedLevel] = useState<FitnessLevel | undefined>(userData.fitnessLevel);
  const [accessibility, setAccessibility] = useState(userData.accessibility);

  const handleComplete = () => {
    updateUserData({
      hasCompletedOnboarding: true,
      goal: selectedGoal,
      fitnessLevel: selectedLevel,
      accessibility,
    });
    navigate('/dashboard');
  };

  const goals: { value: FitnessGoal; label: string; description: string }[] = [
    { value: 'weight-loss', label: 'Weight Loss', description: 'Burn calories and shed pounds' },
    { value: 'muscle-gain', label: 'Muscle Gain', description: 'Build strength and mass' },
    { value: 'general-fitness', label: 'General Fitness', description: 'Stay active and healthy' },
    { value: 'flexibility', label: 'Flexibility', description: 'Improve mobility and range' },
  ];

  const levels: { value: FitnessLevel; label: string; description: string }[] = [
    { value: 'beginner', label: 'Beginner', description: 'Just starting out' },
    { value: 'intermediate', label: 'Intermediate', description: 'Some experience' },
    { value: 'advanced', label: 'Advanced', description: 'Regular training' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Progress indicator */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 mx-1 rounded-full transition-colors ${s <= step ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
              />
            ))}
          </div>
          <p className="text-center text-sm text-gray-600">Step {step} of 3</p>
        </div>

        {/* Step 1: Goal Selection */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <h1 className="text-3xl mb-2">What's Your Goal?</h1>
              <p className="text-gray-600">Choose your primary fitness objective</p>
            </div>

            <div className="grid gap-4">
              {goals.map((goal) => (
                <Card
                  key={goal.value}
                  className={`p-6 cursor-pointer transition-all hover:shadow-lg ${selectedGoal === goal.value
                      ? 'border-blue-600 border-2 bg-blue-50'
                      : 'border-gray-200'
                    }`}
                  onClick={() => setSelectedGoal(goal.value)}
                >
                  <h3 className="text-xl mb-1">{goal.label}</h3>
                  <p className="text-gray-600">{goal.description}</p>
                </Card>
              ))}
            </div>

            <Button
              size="lg"
              className="w-full text-lg py-6"
              disabled={!selectedGoal}
              onClick={() => setStep(2)}
            >
              Continue <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Step 2: Fitness Level */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Zap className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <h1 className="text-3xl mb-2">Fitness Level</h1>
              <p className="text-gray-600">Help us tailor your workouts</p>
            </div>

            <div className="grid gap-4">
              {levels.map((level) => (
                <Card
                  key={level.value}
                  className={`p-6 cursor-pointer transition-all hover:shadow-lg ${selectedLevel === level.value
                      ? 'border-blue-600 border-2 bg-blue-50'
                      : 'border-gray-200'
                    }`}
                  onClick={() => setSelectedLevel(level.value)}
                >
                  <h3 className="text-xl mb-1">{level.label}</h3>
                  <p className="text-gray-600">{level.description}</p>
                </Card>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                size="lg"
                variant="outline"
                className="w-full text-lg py-6"
                onClick={() => setStep(1)}
              >
                Back
              </Button>
              <Button
                size="lg"
                className="w-full text-lg py-6"
                disabled={!selectedLevel}
                onClick={() => setStep(3)}
              >
                Continue <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Accessibility Preferences */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Accessibility className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <h1 className="text-3xl mb-2">Accessibility</h1>
              <p className="text-gray-600">Customize your experience</p>
            </div>

            <Card className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="large-text" className="text-lg">Large Text</Label>
                  <p className="text-sm text-gray-600">Increase text size throughout the app</p>
                </div>
                <Switch
                  id="large-text"
                  checked={accessibility.largeText}
                  onCheckedChange={(checked) =>
                    setAccessibility({ ...accessibility, largeText: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="high-contrast" className="text-lg">High Contrast</Label>
                  <p className="text-sm text-gray-600">Enhanced visibility for better readability</p>
                </div>
                <Switch
                  id="high-contrast"
                  checked={accessibility.highContrast}
                  onCheckedChange={(checked) =>
                    setAccessibility({ ...accessibility, highContrast: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="audio-guidance" className="text-lg">Audio Guidance</Label>
                  <p className="text-sm text-gray-600">Voice instructions during workouts</p>
                </div>
                <Switch
                  id="audio-guidance"
                  checked={accessibility.audioGuidance}
                  onCheckedChange={(checked) =>
                    setAccessibility({ ...accessibility, audioGuidance: checked })
                  }
                />
              </div>
            </Card>

            <div className="flex gap-3">
              <Button
                size="lg"
                variant="outline"
                className="w-full text-lg py-6"
                onClick={() => setStep(2)}
              >
                Back
              </Button>
              <Button
                size="lg"
                className="w-full text-lg py-6"
                onClick={handleComplete}
              >
                Get Started <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
