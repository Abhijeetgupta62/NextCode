const Problem = require("../models/problem");
const Submission = require("../models/submission");
const User = require("../models/user");
const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");


// to submit code
const submitCode = async (req, res) => {
  try {
    const userId = req.result._id;
    const problemId = req.params.id;

    let { code, language } = req.body;

    if (!userId || !code || !problemId || !language) {
      return res.status(400).json({
        success: false,
        error: "Some field missing",
        accepted: false,
        testCases: []
      });
    }

    const problem = await Problem.findById(problemId);

    if(!problem){
      return res.status(404).json({
        success: false,
        error: "Problem not found",
        accepted: false,
        testCases: []
      });
    }

    if(language==='cpp') language = 'c++';
    
    const submittedResult = await Submission.create({
      userId,
      problemId,
      code,
      language,
      status: 'pending',
      testCasesTotal: problem.hiddenTestCases.length
    });

    const languageId = getLanguageById(language);

    const submissions = problem.hiddenTestCases.map((testcase) => ({
      source_code: code,
      language_id: languageId,
      stdin: testcase.input,
      expected_output: testcase.output
    }));

    const submitResult = await submitBatch(submissions);

    if(!submitResult || !Array.isArray(submitResult)) throw new Error("Failed to submit code to Judge");

    const resultToken = submitResult.map((value) => value.token);

    const testResult = await submitToken(resultToken);

    if(!testResult || !Array.isArray(testResult)) throw new Error("Failed to get execution result");

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = 'accepted';
    let errorMessage = null;

    for(const test of testResult){
      if(test.status_id === 3){
        testCasesPassed++;
        runtime += parseFloat(test.time || 0);
        memory = Math.max(memory, test.memory || 0);
      } 
      else{
        status = 'wrong';
        if(test.status_id===6){
          status = 'error';
          errorMessage = 'Compilation Error';
        } 
        else if(test.status_id===7){
          status = 'error';
          errorMessage = 'Runtime Error';
        } 
        else if(test.status_id===5){
          status = 'error';
          errorMessage = 'Time Limit Exceeded';
        } 
        else{
          errorMessage = test.stderr || 'Wrong Answer';
        }
        break;
      }
    }
    submittedResult.status = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;
    await submittedResult.save();

    const accepted = status === 'accepted';

    // Only mark problem solved if accepted
    if(accepted && !req.result.problemSolved.includes(problemId)){
      req.result.problemSolved.push(problemId);
      await req.result.save();
    }

    return res.status(201).json({
      accepted,
      totalTestCases: submittedResult.testCasesTotal,
      passedTestCases: testCasesPassed,
      runtime,
      memory,
      error: errorMessage,
      testCases: testResult
    });

  } 
  catch(err){
    console.error("Submit Code Error:", err);
    return res.status(500).json({
      accepted: false,
      success: false,
      error: err.message || "Internal server error",
      testCases: [],
      totalTestCases: 0,
      passedTestCases: 0,
      runtime: 0,
      memory: 0
    });
  }
};

// to run code
const runCode = async (req, res) => {
  try {
    const userId = req.result._id;
    const problemId = req.params.id;

    let { code, language } = req.body;

    if (!userId || !code || !problemId || !language) {
      return res.status(400).json({
        success: false,
        error: "Some field missing",
        testCases: []
      });
    }

    const problem = await Problem.findById(problemId);

    if (!problem) {
      return res.status(404).json({
        success: false,
        error: "Problem not found",
        testCases: []
      });
    }

    if(language === 'cpp') language = 'c++';
    
    const languageId = getLanguageById(language);

    const submissions = problem.visibleTestCases.map((testcase) => ({
      source_code: code,
      language_id: languageId,
      stdin: testcase.input,
      expected_output: testcase.output
    }));

    const submitResult = await submitBatch(submissions);

    if(!submitResult || !Array.isArray(submitResult)) {
      return res.status(500).json({
        success: false,
        error: "Failed to submit code to Judge",
        testCases: []
      });
    }

    const resultToken = submitResult.map((value) => value.token);

    const testResult = await submitToken(resultToken);

    if(!testResult || !Array.isArray(testResult)){
      return res.status(500).json({
        success: false,
        error: "Failed to get execution result",
        testCases: []
      });
    }

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = true;
    for(const test of testResult){
      if(test.status_id === 3){
        testCasesPassed++;
        runtime += parseFloat(test.time || 0);
        memory = Math.max(memory, test.memory || 0);
      } 
      else status = false;
    }
    return res.status(200).json({
      success: status,
      testCases: testResult,
      runtime,
      memory,
      testCasesPassed,
      totalTestCases: testResult.length
    });

  } 
  catch(err){
    console.error("Run Code Error:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Internal server error",
      testCases: []
    });
  }
};


module.exports = {submitCode,runCode};