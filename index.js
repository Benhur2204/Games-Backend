const express = require('express')
const cors = require('cors')
const { pool } = require('./config');

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended:false}));
app.use(cors());

const getGames = async (request, response) => {
    try {    
        const { rows } = await pool.query(`SELECT cadastro, marca, modelo, quantidade, valor, to_char(data_entrada,'YYYY-MM-DD') AS data_entrada 
FROM video_games ORDER BY cadastro`);
        return response.status(200).json(rows);        
    } catch (err) {
        return response.status(400).json({
            status: 'error',
            message: 'Erro ao consultar os produtos: ' + err
        })
    }
}


   const addGames = async (request, response) => {
    try {
        const { marca, modelo, quantidade, valor, data_entrada } = request.body;
        const results = await pool.query(`INSERT INTO video_games (marca, modelo, quantidade, 
            valor, data_entrada) VALUES ($1, $2, $3, $4, $5) 
            RETURNING cadastro, marca, modelo, quantidade, valor,
             to_char(data_entrada,'YYYY-MM-DD') as data_entrada`,
            [marca, modelo, quantidade, valor, data_entrada]);
        const linhainserida = results.rows[0];
        return response.status(200).json({
            status: "success", message: "Console Cadastrado",
            objeto: linhainserida
        });
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}

const updateGames = async (request, response) => {
    try {
        const { cadastro, marca, modelo, quantidade, valor, data_entrada } = request.body;
        const results = await pool.query(`UPDATE video_games SET marca=$2, modelo=$3, 
            quantidade=$4, valor=$5, data_entrada=$6
            WHERE cadastro=$1 
            RETURNING cadastro, marca, modelo, quantidade, valor,
             to_char(data_entrada,'YYYY-MM-DD') as data_entrada`,
            [cadastro, marca, modelo, quantidade, valor, data_entrada]);
        const linhaalterada = results.rows[0];
        return response.status(200).json({
            status: "success", message: "Produto alterado",
            objeto: linhaalterada
        });
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}

const deleteGames = async (request, response) => {
    const cadastro = request.params.cadastro;
    try {
        const results = await pool.query(`DELETE FROM video_games WHERE cadastro = $1`, [cadastro]);
        if (results.rowCount == 0) {
            return response.status(400).json({
                status: 'error',
                message: `Nenhum registro encontrado com o código ${cadastro} para ser removido`
            });
        } else {
            return response.status(200).json({
                status: "success", message: "Produto removido com sucesso"
            });
        }
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}

const getGamesPorCadastro = async (request, response) => {
    const cadastro = request.params.cadastro;
    try {
        const results = await pool.query(` SELECT cadastro, marca, modelo, quantidade, valor, to_char(data_entrada,'YYYY-MM-DD') AS data_entrada 
FROM video_games 
             WHERE cadastro = $1
			ORDER BY cadastro`, [cadastro]);
        if (results.rowCount == 0) {
            return response.status(400).json({
                status: 'error',
                message: `Nenhum registro encontrado com o código ${cadastro}`
            });
        } else {
            const produto = results.rows[0];
            return response.status(200).json(produto);
        }
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}


app.route('/video_games')
    .get(getGames)
    .post(addGames)
    .put(updateGames)

app.route('/video_games/:cadastro')
    .get(getGamesPorCadastro)
    .delete(deleteGames)

    app.listen(process.env.PORT || 3002, () => {
    console.log('Servidor da API rodando....')
})