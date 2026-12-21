export const setQuestions=(pool,round)=>[0,1,2].map(i=>pool[(3*round+i)%pool.length]);
export function gradeSet(questions,choices,hints){
  const marks=questions.map((q,i)=>q.correct===choices[i]);
  const right=marks.filter(Boolean).length,help=hints.filter(Boolean).length;
  const mistakes=questions.flatMap((q,i)=>marks[i]?[]:[{prompt:q.prompt,selected:q.choices[choices[i]],answer:q.choices[q.correct],reason:q.reason}]);
  return {right,hints:help,success:right===3&&!help,mistakes,
    prompts:questions.map(q=>q.prompt),hinted:questions.map((_,i)=>!!hints[i])};
}
