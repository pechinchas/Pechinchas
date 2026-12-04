import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { supabase } from "../services/supabase";
import { slugify } from "../utils/slugify";

function ShopApplication() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    business_type: "independent",
    contact_email: "",
    phone: "",
    whatsapp: "",
    website_url: "",
    instagram_url: "",
    postal_code: "",
    address_line: "",
    neighborhood: "",
    city: "",
    state: "",
    show_address: false,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");

    if (!form.name.trim() || !form.city.trim()) {
      setMessage("Preencha o nome da loja e a cidade.");
      return;
    }

    if (!/^[A-Za-z]{2}$/.test(form.state)) {
      setMessage("Informe a sigla do estado com duas letras.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Faça login para cadastrar uma loja.");
      }

      const { data, error } = await supabase
        .from("marketplace_shops")
        .insert({
          owner_id: user.id,
          ...form,
          state: form.state.toUpperCase(),
          slug: slugify(form.name),
        })
        .select("id, name, status")
        .single();

      if (error) throw error;

      navigate(
        `/painel-lojista?shop=${data.id}`,
        {
          state: {
            message: "Cadastro enviado para análise.",
          },
        }
      );
    } catch (error) {
      setMessage(
        error.message ||
        "Não foi possível cadastrar a loja."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="pech-shop-application">
      <header>
        <h1>Cadastre sua loja no Pechincha$</h1>

        <p>
          Divulgue seus produtos, alcance novos clientes
          e ajude a fortalecer os pequenos negócios brasileiros.
        </p>
      </header>

      <form onSubmit={handleSubmit}>
        <label>
          Nome da loja
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Descrição
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
          />
        </label>

        <label>
          Tipo de negócio
          <select
            name="business_type"
            value={form.business_type}
            onChange={handleChange}
          >
            <option value="independent">
              Loja independente
            </option>

            <option value="thrift">
              Brechó
            </option>

            <option value="brand">
              Marca própria
            </option>

            <option value="artisan">
              Artesanato
            </option>

            <option value="regional">
              Comércio regional
            </option>

            <option value="other">
              Outro
            </option>
          </select>
        </label>

        <label>
          E-mail comercial
          <input
            type="email"
            name="contact_email"
            value={form.contact_email}
            onChange={handleChange}
          />
        </label>

        <label>
          Telefone
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />
        </label>

        <label>
          WhatsApp comercial
          <input
            name="whatsapp"
            value={form.whatsapp}
            onChange={handleChange}
          />
        </label>

        <label>
          Site
          <input
            type="url"
            name="website_url"
            value={form.website_url}
            onChange={handleChange}
            placeholder="https://..."
          />
        </label>

        <label>
          Instagram
          <input
            type="url"
            name="instagram_url"
            value={form.instagram_url}
            onChange={handleChange}
            placeholder="https://instagram.com/..."
          />
        </label>

        <h2>Localização</h2>

        <label>
          CEP
          <input
            name="postal_code"
            value={form.postal_code}
            onChange={handleChange}
          />
        </label>

        <label>
          Endereço comercial
          <input
            name="address_line"
            value={form.address_line}
            onChange={handleChange}
          />
        </label>

        <label>
          Bairro
          <input
            name="neighborhood"
            value={form.neighborhood}
            onChange={handleChange}
          />
        </label>

        <label>
          Cidade
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Estado (UF)
          <input
            name="state"
            value={form.state}
            onChange={handleChange}
            maxLength={2}
            required
          />
        </label>

        <label className="pech-checkbox-label">
          <input
            type="checkbox"
            name="show_address"
            checked={form.show_address}
            onChange={handleChange}
          />

          Permitir que o endereço comercial completo
          apareça publicamente.
        </label>

        <p className="pech-form-note">
          A cidade e o estado poderão ser exibidos na
          página da loja. O endereço completo só será
          mostrado se você autorizar.
        </p>

        {message && (
          <p role="alert">{message}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? "Enviando..."
            : "Enviar cadastro"}
        </button>
      </form>
    </main>
  );
}

export default ShopApplication;