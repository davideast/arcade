export default {
  game: 'tictactoe',
  entries: [
    {
      id: 'tictactoe-logic',
      kind: 'boundedModule',
      source: 'policies/tictactoe-logic.policy',
      outJs: 'src/tictactoe-logic.generated.mjs',
    },
    {
      id: 'tictactoe-has-line',
      kind: 'function',
      source: 'policies/tictactoe-has-line.policy',
      outJs: 'src/tictactoe-has-line.generated.mjs',
      firestore: {
        outRules: 'tictactoe-policy.generated.rules',
      },
    },
    {
      id: 'tictactoe-create',
      kind: 'policy',
      source: 'policies/tictactoe-create.policy',
      outJs: 'src/tictactoe-create.generated.mjs',
      firestore: {
        outRules: 'tictactoe-policy.generated.rules',
        exportName: 'ticTacToeCreateState',
        mode: 'complete',
        bindings: {
          after: 'request.resource.data',
          'after.currentTurn': 'request.resource.data.currentTurn',
          'after.winner': 'request.resource.data.winner',
          'after.moveCount': 'request.resource.data.moveCount',
          'after.lastMove': 'request.resource.data.lastMove',
          'after.board': 'request.resource.data.board',
        },
      },
    },
    {
      id: 'tictactoe-move',
      kind: 'policy',
      source: 'policies/tictactoe-move.policy',
      outJs: 'src/tictactoe-move.generated.mjs',
      firestore: {
        outRules: 'tictactoe-policy.generated.rules',
        exportName: 'ticTacToeMoveCore',
        mode: 'complete',
        bindings: {
          'input.auth': 'request.auth',
          'input.uid': 'request.auth.uid',
          'before.status': 'resource.data.status',
          'before.currentTurn': 'resource.data.currentTurn',
          'before.host': 'resource.data.host',
          'before.guest': 'resource.data.guest',
          'before.moveCount': 'resource.data.moveCount',
          'before.board': 'resource.data.board',
          'after.currentTurn': 'request.resource.data.currentTurn',
          'after.moveCount': 'request.resource.data.moveCount',
          'after.lastMove': 'request.resource.data.lastMove',
          'after.board': 'request.resource.data.board',
        },
      },
    },
    {
      id: 'tictactoe-draw',
      kind: 'policy',
      source: 'policies/tictactoe-draw.policy',
      outJs: 'src/tictactoe-draw.generated.mjs',
      firestore: {
        outRules: 'tictactoe-policy.generated.rules',
        exportName: 'ticTacToeDrawCheck',
        mode: 'complete',
        bindings: {
          'after.winner': 'request.resource.data.winner',
          'after.moveCount': 'request.resource.data.moveCount',
        },
      },
    },
  ],
};
