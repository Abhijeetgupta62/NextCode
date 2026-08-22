const axios = require('axios');


// Get language ID
const getLanguageById = (lang) => {
  const language = {
    "c++": 54,
    "java": 62,
    "javascript": 63
  };
  return language[lang.toLowerCase()];
};

// Submit batch
const submitBatch = async (submissions) => {
  const options = {
    method: 'POST',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      base64_encoded: 'false'
    },
    headers: {
      'x-rapidapi-key': process.env.JUDGE0_KEY,
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
      'Content-Type': 'application/json'
    },
    data:{
      submissions
    }
  };
  try{
    const response = await axios.request(options);
    if(!response.data || !Array.isArray(response.data)) throw new Error('Invalid response from Judge0');
    return response.data;
  } 
  catch(error){
    console.error(
      'Judge0 Submit Batch Error:',
      error.response?.data || error.message
    );
    throw new Error(
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Failed to submit code to Judge0'
    );
  }
};

// Proper delay
const waiting = (timer) => {
  return new Promise((resolve) => {
    setTimeout(resolve, timer);
  });
};


// Get submission results
const submitToken = async (resultToken) => {
  const options = {
    method: 'GET',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      tokens: resultToken.join(","),
      // IMPORTANT:
      // true is required because some Judge0 output
      // cannot be converted to UTF-8
      base64_encoded: 'true',
      fields: '*'
    },

    headers: {
      'x-rapidapi-key': process.env.JUDGE0_KEY,
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
    }
  };


  while(true){
    try {
      const response = await axios.request(options);
      const result = response.data;

      // Validate Judge0 response
      if (
        !result ||
        !Array.isArray(result.submissions)
      ) {
        throw new Error('Invalid response from Judge0');
      }


      // Check whether all test cases are completed
      const isResultObtained =
        result.submissions.every(
          (submission) => submission.status_id > 2
        );


      if (isResultObtained) {

        // Decode Base64 fields
        const decodedSubmissions =
          result.submissions.map((submission) => ({

            ...submission,

            stdout: submission.stdout
              ? Buffer
                  .from(submission.stdout, 'base64')
                  .toString('utf8')
              : null,

            stderr: submission.stderr
              ? Buffer
                  .from(submission.stderr, 'base64')
                  .toString('utf8')
              : null,

            compile_output: submission.compile_output
              ? Buffer
                  .from(submission.compile_output, 'base64')
                  .toString('utf8')
              : null,

            message: submission.message
              ? Buffer
                  .from(submission.message, 'base64')
                  .toString('utf8')
              : null
          }));


        return decodedSubmissions;
      }


      // Wait before checking again
      await waiting(1000);

    } catch (error) {

      console.error(
        'Judge0 Result Error:',
        error.response?.data || error.message
      );

      throw new Error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Failed to get submission result'
      );
    }
  }
};


module.exports = { getLanguageById, submitBatch, submitToken};