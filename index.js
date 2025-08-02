import express from "express";
import axios from "axios";
import bodyParser from "body-parser";
import {decode} from 'html-entities';

const app = express();
const port = 3000;
const API_URL = "https://opentdb.com/api.php";

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/",(req,res)=> {
  res.render("index.ejs",{error: "Make trivia rules"});
});

app.post("/", async (req,res)=>{
  console.log(req.body);
  if (req.body.questions === ""){
    req.body.questions="1";
  }
  try{
    const response=await axios.get(API_URL+"?amount="+req.body.questions+"&category="+req.body.category+"&difficulty="+req.body.difficulty+"&type="+req.body.type)
    console.log(response.data);
    const questionList =response.data.results;
    questionList.forEach(questionAndAnswer => {
      questionAndAnswer.question=decode(questionAndAnswer.question);
      questionAndAnswer.correct_answer=decode(questionAndAnswer.correct_answer);
      for (var i=0; i<questionAndAnswer.incorrect_answers.length;i++){
        questionAndAnswer.incorrect_answers[i]=decode(questionAndAnswer.incorrect_answers[i]);
      }
      questionAndAnswer.incorrect_answers.splice(Math.floor(Math.random()*3),0,questionAndAnswer.correct_answer);
    });
    res.render("index.ejs",{questionList:questionList});
  } catch (error) {
    console.log(error);
    res.render("index.ejs",{error: error.message});
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
