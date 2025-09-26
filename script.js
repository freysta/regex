const patterns = {
    nome: /^[A-Za-zÀ-ÿ\s]{2,}( [A-Za-zÀ-ÿ\s]{2,})+$/,
    cpf: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
    rg: /^\d{2}\.\d{3}\.\d{3}-\d{1}$/,
    dataNascimento: /^(\d{2})\/(\d{2})\/(\d{4})$/,
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    telefone: /^\(\d{2}\)\s?\d{4,5}-\d{4}$/,
    whatsapp: /^\(\d{2}\)\s?9\d{4}-\d{4}$/,
    cep: /^\d{5}-\d{3}$/,
    numeroCasa: /^[A-Za-z0-9\s]+$/,
    senhaForte: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{10,}$/,
    placaAntiga: /^[A-Z]{3}-\d{4}$/,
    placaMercosul: /^[A-Z]{3}\d[A-Z]\d{2}$/,
    pis: /^\d{3}\.\d{5}\.\d{2}-\d{1}$/
};

function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return false;
    return true;
}

function validarPIS(pis) {
    pis = pis.replace(/\D/g, '');
    if (pis.length !== 11 || /^(\d)\1{10}$/.test(pis)) return false;
    let soma = 0, resto;
    const multiplicadores = [3, 4, 5, 9, 8, 7, 6, 5, 4, 3, 2];
    for (let i = 0; i < 10; i++) soma += parseInt(pis.charAt(i)) * multiplicadores[i];
    resto = soma % 11;
    if (resto < 2) resto = 0;
    else resto = 11 - resto;
    return resto === parseInt(pis.charAt(10));
}

function calcularIdade(dataNasc) {
    const [dia, mes, ano] = dataNasc.split('/').map(Number);
    const hoje = new Date();
    const nascimento = new Date(ano, mes - 1, dia);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) idade--;
    return idade;
}

function validarData(data) {
    const [dia, mes, ano] = data.split('/').map(Number);
    const dataObj = new Date(ano, mes - 1, dia);
    return dataObj.getDate() === dia && dataObj.getMonth() === mes - 1 && dataObj.getFullYear() === ano && calcularIdade(data) >= 16;
}

function aplicarMascara(input, mascara) {
    let valor = input.value.replace(/\D/g, '');
    let resultado = valor.replace(mascara.regex, mascara.resultado);
    input.value = resultado;
}

const mascaras = {
    cpf: { regex: /(\d{3})(\d)/, resultado: '$1.$2' },
    rg: { regex: /(\d{2})(\d)/, resultado: '$1.$2' },
    dataNascimento: { regex: /(\d{2})(\d)/, resultado: '$1/$2' },
    telefone: { regex: /(\d{2})(\d)/, resultado: '($1) $2' },
    whatsapp: { regex: /(\d{2})(\d)/, resultado: '($1) $2' },
    cep: { regex: /(\d{5})(\d)/, resultado: '$1-$2' },
    pis: { regex: /(\d{3})(\d)/, resultado: '$1.$2' }
};

function validarCampo(campo, pattern, validacaoExtra = null) {
    const valor = campo.value.trim();
    const erro = campo.nextElementSibling;
    if (!valor) {
        campo.classList.remove('valid', 'invalid');
        erro.textContent = '';
        return false;
    }
    if (pattern && !pattern.test(valor)) {
        campo.classList.add('invalid');
        campo.classList.remove('valid');
        erro.textContent = 'Formato inválido.';
        return false;
    }
    if (validacaoExtra && !validacaoExtra(valor)) {
        campo.classList.add('invalid');
        campo.classList.remove('valid');
        erro.textContent = 'Validação falhou.';
        return false;
    }
    campo.classList.add('valid');
    campo.classList.remove('invalid');
    erro.textContent = '';
    return true;
}

function atualizarCondicionais() {
    const dataNasc = document.getElementById('dataNascimento').value;
    const responsavelGroup = document.getElementById('responsavelGroup');
    const placa = document.getElementById('placa').value;
    const cnhGroup = document.getElementById('cnhGroup');
    const categoriaGroup = document.getElementById('categoriaCnhGroup');

    if (dataNasc && validarData(dataNasc) && calcularIdade(dataNasc) < 18) {
        responsavelGroup.style.display = 'block';
    } else {
        responsavelGroup.style.display = 'none';
        document.getElementById('responsavel').value = '';
    }

    if (placa && (patterns.placaAntiga.test(placa) || patterns.placaMercosul.test(placa))) {
        cnhGroup.style.display = 'block';
        categoriaGroup.style.display = 'block';
    } else {
        cnhGroup.style.display = 'none';
        categoriaGroup.style.display = 'none';
        document.getElementById('cnh').value = '';
        document.getElementById('categoriaCnh').value = '';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('validationForm');
    const campos = form.querySelectorAll('input, select');

    campos.forEach(campo => {
        campo.addEventListener('input', function() {
            const nome = campo.id;
            let pattern = null;
            let extra = null;

            switch (nome) {
                case 'nome':
                    pattern = patterns.nome;
                    break;
                case 'cpf':
                    aplicarMascara(campo, { regex: /(\d{3})(\d{3})(\d{3})(\d{2})/, resultado: '$1.$2.$3-$4' });
                    pattern = patterns.cpf;
                    extra = validarCPF;
                    break;
                case 'rg':
                    aplicarMascara(campo, { regex: /(\d{2})(\d{3})(\d{3})(\d)/, resultado: '$1.$2.$3-$4' });
                    pattern = patterns.rg;
                    break;
                case 'dataNascimento':
                    aplicarMascara(campo, { regex: /(\d{2})(\d{2})(\d{4})/, resultado: '$1/$2/$3' });
                    pattern = patterns.dataNascimento;
                    extra = validarData;
                    break;
                case 'email':
                    pattern = patterns.email;
                    break;
                case 'telefone':
                    aplicarMascara(campo, { regex: /(\d{2})(\d{4,5})(\d{4})/, resultado: '($1) $2-$3' });
                    pattern = patterns.telefone;
                    break;
                case 'whatsapp':
                    aplicarMascara(campo, { regex: /(\d{2})(9\d{4})(\d{4})/, resultado: '($1) $2-$3' });
                    pattern = patterns.whatsapp;
                    break;
                case 'cep':
                    aplicarMascara(campo, { regex: /(\d{5})(\d{3})/, resultado: '$1-$2' });
                    pattern = patterns.cep;
                    break;
                case 'numeroCasa':
                    pattern = patterns.numeroCasa;
                    break;
                case 'senha':
                    pattern = patterns.senhaForte;
                    break;
                case 'confirmacaoSenha':
                    const senha = document.getElementById('senha').value;
                    if (senha && campo.value !== senha) {
                        campo.classList.add('invalid');
                        campo.nextElementSibling.textContent = 'Senhas não coincidem.';
                        return;
                    }
                    break;
                case 'placa':
                    pattern = new RegExp(`^(${patterns.placaAntiga.source}|${patterns.placaMercosul.source})$`);
                    break;
                case 'pis':
                    aplicarMascara(campo, { regex: /(\d{3})(\d{5})(\d{2})(\d)/, resultado: '$1.$2.$3-$4' });
                    pattern = patterns.pis;
                    extra = validarPIS;
                    break;
                case 'responsavel':
                    pattern = patterns.nome;
                    break;
                case 'cnh':
                    pattern = /^\d+$/;
                    break;
                case 'categoriaCnh':
                    if (!campo.value) {
                        campo.classList.add('invalid');
                        campo.nextElementSibling.textContent = 'Selecione uma categoria.';
                        return;
                    }
                    campo.classList.add('valid');
                    campo.classList.remove('invalid');
                    campo.nextElementSibling.textContent = '';
                    break;
            }

            if (pattern || extra) {
                validarCampo(campo, pattern, extra);
            }

            atualizarCondicionais();

            const tel = document.getElementById('telefone').value;
            const wap = document.getElementById('whatsapp').value;
            if (tel && wap && tel === wap) {
                document.getElementById('whatsappError').textContent = 'WhatsApp deve ser diferente do telefone.';
                document.getElementById('whatsapp').classList.add('invalid');
            }
        });

        campo.addEventListener('blur', function() {
            if (!this.value.trim()) {
                this.classList.remove('valid', 'invalid');
                this.nextElementSibling.textContent = '';
            }
        });
    });

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        let valido = true;

        campos.forEach(campo => {
            const nome = campo.id;
            if (nome === 'confirmacaoSenha') {
                const senha = document.getElementById('senha').value;
                if (senha && campo.value !== senha) valido = false;
            } else {
                campo.dispatchEvent(new Event('input'));
                if (campo.classList.contains('invalid')) valido = false;
            }
        });

        atualizarCondicionais();
        const responsavelGroup = document.getElementById('responsavelGroup');
        const responsavel = document.getElementById('responsavel');
        if (responsavelGroup.style.display === 'block' && !responsavel.value.trim()) valido = false;

        const cnhGroup = document.getElementById('cnhGroup');
        const cnh = document.getElementById('cnh');
        if (cnhGroup.style.display === 'block' && !cnh.value.trim()) valido = false;

        const categoriaGroup = document.getElementById('categoriaCnhGroup');
        const categoria = document.getElementById('categoriaCnh');
        if (categoriaGroup.style.display === 'block' && !categoria.value) valido = false;

        if (valido) {
            alert('Formulário enviado com sucesso!');
        } else {
            alert('Por favor, corrija os erros no formulário.');
        }
    });
});
