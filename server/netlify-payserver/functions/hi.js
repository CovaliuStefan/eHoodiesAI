exports.handler = async function (event, context) {
  const { path, httpMethod, headers, queryStringParameters, body } = event;
  console.log("hi")
    // return {
    //   statusCode: 200,
    //   body: JSON.stringify({ message: "Hello World" }),
    //   headers: {
    //     "access-control-allow-origin": "*",
    //   },
    // };
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({
        path,
        httpMethod,
        queryStringParameters,
        headers,
        body: body ? JSON.parse(body) : "hi",
      }),
    };
  };