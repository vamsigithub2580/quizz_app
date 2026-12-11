package com.example.QuizzApp.Quizz.Services;

import com.example.QuizzApp.Questions.Models.Question;
import com.example.QuizzApp.Questions.Models.QuestionDto;
import com.example.QuizzApp.Quizz.Models.Quizz;
import com.example.QuizzApp.Quizz.Repositories.QuizzRepo;
import com.example.QuizzApp.Quizz.Models.Response;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
public class QuizzService {

    private final QuizzRepo quizzRepo;

    public QuizzService(QuizzRepo quizzRepo){
        this.quizzRepo = quizzRepo;
    }

    public ResponseEntity<?> getQuizz(Integer id) {
        try{
            Quizz quizz = quizzRepo.findById(id).orElseThrow(()-> new RuntimeException("Quizz not found"));
            List<Question> questions = quizz.getQuestions();
            List<QuestionDto> questionDtos = new ArrayList<>();
            for(Question question : questions){
                questionDtos.add(new QuestionDto(question));
            }
            return new ResponseEntity<>(questionDtos, HttpStatus.OK);

        }catch(RuntimeException e){
            return new ResponseEntity<String>(e.getMessage(), HttpStatus.NOT_FOUND);
        }
    }

    public ResponseEntity<String> createQuizz(String title, String category, int numQ) {
        List<Question> questions = quizzRepo.findByCategoryRandom(numQ, category);
        System.out.println(questions);
        Quizz quizz = new Quizz();
        quizz.setTitle(title);
        quizz.setQuestions(questions);
        quizzRepo.save(quizz);
            return new ResponseEntity<String>("Quizz Created with id = "+quizz.getId(), HttpStatus.CREATED);
    }

    public ResponseEntity<Integer> calculateResult(
            Integer id, List<Response> responses) {

        Quizz quizz = quizzRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Quiz not found"));

        List<Question> questions = quizz.getQuestions();

        if (responses == null || responses.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Responses cannot be empty");
        }

        // Collect all valid question IDs
        Set<Integer> validQuestionIds = new HashSet<>();

        for (Question question : questions) {
            validQuestionIds.add(question.getId());
        }

        // Store submitted answers against question IDs
        Map<Integer, String> submittedAnswers = new HashMap<>();

        for (Response response : responses) {

            // Validate response
            if (response == null || response.getId() == null
                    || response.getResponse() == null
                    || response.getResponse().isBlank()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid response");
            }

            Integer questionId = response.getId();

            // Check whether question belongs to the quiz
            if (!validQuestionIds.contains(questionId)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Question does not belong to this quiz: " + questionId);
            }

            // Check for duplicate responses
            if (submittedAnswers.containsKey(questionId)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Duplicate response for question: " + questionId);
            }

            submittedAnswers.put(questionId, response.getResponse());
        }

        // Check whether all questions are answered
        if (!submittedAnswers.keySet().equals(validQuestionIds)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "All questions must be answered");
        }

        // Calculate score using question IDs
        int right = 0;

        for (Question question : questions) {

            String submittedAnswer = submittedAnswers.get(question.getId());

            if (Objects.equals(question.getRightAnswer(), submittedAnswer)) {
                right++;
            }
        }

        return ResponseEntity.ok(right);
    }

}