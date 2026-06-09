import { useState, useCallback } from 'react';
import { runCode as apiRunCode, runTests as apiRunTests } from '../services/api';
import { EXECUTION_STATUS } from '../utils/constants';

const initialOutput = {
  stdout: '',
  stderr: '',
  exitCode: null,
  executionTime: null,
  timedOut: false,
  status: EXECUTION_STATUS.IDLE,
};

export function useCodeExecution() {
  const [output, setOutput]           = useState(initialOutput);
  const [testResults, setTestResults] = useState(null);
  const [isRunning, setIsRunning]     = useState(false);
  const [runCount, setRunCount]       = useState(0);

  const clearOutput = useCallback(() => {
    setOutput(initialOutput);
    setTestResults(null);
  }, []);

  const execute = useCallback(async ({ language, code, input }) => {
    setIsRunning(true);
    setOutput({ ...initialOutput, status: EXECUTION_STATUS.RUNNING });

    try {
      const res = await apiRunCode({ language, code, input });
      setOutput({
        stdout:        res.data.stdout,
        stderr:        res.data.stderr,
        exitCode:      res.data.exitCode,
        executionTime: res.data.executionTime,
        timedOut:      res.data.timedOut,
        status:        res.data.status,
      });
      setRunCount((c) => c + 1);
    } catch (err) {
      setOutput({
        ...initialOutput,
        stderr: err.message,
        status: EXECUTION_STATUS.ERROR,
      });
    } finally {
      setIsRunning(false);
    }
  }, []);

  const executeTests = useCallback(async ({ language, code, testCases }) => {
    if (!testCases || testCases.length === 0) return;
    setIsRunning(true);
    setTestResults({ running: true, results: [], summary: null });

    try {
      const res = await apiRunTests({ language, code, testCases });
      setTestResults({
        running: false,
        results: res.data.results,
        summary: res.data.summary,
      });
    } catch (err) {
      setTestResults({ running: false, results: [], summary: null, error: err.message });
    } finally {
      setIsRunning(false);
    }
  }, []);

  return {
    output,
    testResults,
    isRunning,
    runCount,
    execute,
    executeTests,
    clearOutput,
  };
}
