const express = require('express');
const router = express.Router();

const {
  list,
  create,
  update,
  remove,
  assign,
  unassign
} = require('../controllers/teamController');

router.get('/', list);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);
router.post('/:teamId/assign', assign);
router.post('/:teamId/unassign', unassign);

module.exports = router;
