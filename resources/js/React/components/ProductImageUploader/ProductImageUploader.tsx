import React, {
    useState,
    useRef,
    forwardRef,
    useImperativeHandle,
  } from "react";
  import axios from "axios";
  
  interface ProductModel {
    id: number | string;
    name?: string;

  }
  
  export interface ProductImageUploaderRef {
    enabled: () => void;
    disabled: () => void;
  }
  
  interface ProductImageUploaderProps {
    productModel: ProductModel;
  }
  
  type UploadStatus = "idle" | "uploading" | "success" | "error" | "disabled";
  
  const ProductImageUploader = forwardRef<
    ProductImageUploaderRef,
    ProductImageUploaderProps
  >(({ productModel }, ref) => {
    const [status, setStatus] = useState<UploadStatus>("idle");
    const [file, setFile] = useState<File | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
  
    useImperativeHandle(ref, () => ({
      enabled: () => setStatus("idle"),
      disabled: () => setStatus("disabled"),
    }));
  
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files[0]) {
        setFile(event.target.files[0]);
      }
    };
  
    const handleUpload = async () => {
      if (!file || status === "disabled") return;
  
      const formData = new FormData();
      formData.append("image", file);
  
      setStatus("uploading");
  
      try {
        await axios.post(`/api/products/${productModel.id}/image`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        setStatus("success");
        setFile(null);
        if (inputRef.current) inputRef.current.value = "";
      } catch (error) {
        console.error(error);
        setStatus("error");
      }
    };
  
    const renderAlert = () => {
      switch (status) {
        case "success":
          return <div className="alert alert-success mt-2">Upload realizado com sucesso!</div>;
        case "error":
          return <div className="alert alert-danger mt-2">Erro ao enviar a imagem.</div>;
        case "disabled":
          return <div className="alert alert-secondary mt-2">Upload desabilitado.</div>;
        default:
          return null;
      }
    };
  
    return (
      <div>
        <input
          type="file"
          className="form-control"
          disabled={status === "disabled" || status === "uploading"}
          onChange={handleFileChange}
          ref={inputRef}
        />
        <button
          className="btn btn-primary mt-2"
          disabled={!file || status === "disabled" || status === "uploading"}
          onClick={handleUpload}
        >
          {status === "uploading" ? "Enviando..." : "Enviar Imagem"}
        </button>
        {renderAlert()}
      </div>
    );
  });
  
  export default ProductImageUploader;
  