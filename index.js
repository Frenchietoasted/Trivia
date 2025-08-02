import express from "express";
import axios from "axios";
import bodyParser from "body-parser";
import {decode} from 'html-entities';

const app = express();
const port = 3000;
const API_URL = "https://opentdb.com/api.php"; //Trivia API

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/",(req,res)=> {
  res.render("index.ejs",{error: "Make trivia rules"}); //Too sleepy to format this properly
});

app.post("/", async (req,res)=>{
  console.log(req.body);
  if (req.body.questions === ""){ //Handles no input for questions
    req.body.questions="1";
  }
  try{
    //Trying to get a list of questions matching the requirements
    const response=await axios.get(API_URL+"?amount="+req.body.questions+"&category="+req.body.category+"&difficulty="+req.body.difficulty+"&type="+req.body.type)
    console.log(response.data);
    const questionList =response.data.results;

    // Below code decodes the response which is HTML to plain text
    
    questionList.forEach(questionAndAnswer => {
      questionAndAnswer.question=decode(questionAndAnswer.question);
      questionAndAnswer.correct_answer=decode(questionAndAnswer.correct_answer);
      for (var i=0; i<questionAndAnswer.incorrect_answers.length;i++){
        questionAndAnswer.incorrect_answers[i]=decode(questionAndAnswer.incorrect_answers[i]);
      }
      // Add correct question to question list to display later on
      questionAndAnswer.incorrect_answers.splice(Math.floor(Math.random()*3),0,questionAndAnswer.correct_answer);
    });
    //returns the question list
    res.render("index.ejs",{questionList:questionList});
  } catch (error) {
    console.log(error);
    res.render("index.ejs",{error: error.message});
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
