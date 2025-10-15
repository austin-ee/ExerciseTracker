const router = require('express').Router();
const controller = require('./controller');

router.post('/users', controller.createUser);
router.post('/users/:_id/exercises', controller.addExercise);
router.get('/users/:_id/logs', controller.getLogs);
router.get('/users', controller.getUsers);

module.exports = router;