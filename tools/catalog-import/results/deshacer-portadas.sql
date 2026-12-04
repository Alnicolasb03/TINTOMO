-- Retira las portadas enlazadas que creó importar-portadas.sql.
-- No toca ninguna otra fila de cover_assets.

begin;

delete from public.cover_assets where id in ('5eac476e-ec1e-5629-92d5-919f2c361f50', '2d71b82e-89fb-5388-a1b3-573b42b0ae56', '0767d336-50e8-5e66-b02f-000f5e0cfa09', '60d81293-a66a-5459-baaa-27213e4f480f', '29f66aed-6ca2-5485-911d-a150b81d4f22', 'd229d997-514c-5759-853b-17afbbcf6c27', '3dcaaf32-f6b5-5f08-8524-082f0fa90439', '522aa5ca-2396-5f89-9d02-fa34b1448515', '2a3f8e3c-8350-5fce-b2f7-7e7280a641ee', 'dace25ed-c472-5b8b-bc7c-826d772aefa3', 'd76080e5-aed7-570c-9465-bee311dd6da3', 'cb189eec-3e0d-5ffa-8758-e12184ba6ee2', '3a9e6a8d-9182-5993-aaf8-08e6958306b0', 'b785f57a-7970-5eca-a729-7b17732dc599', '8cf10e63-e122-5f72-aa93-05080ba81ed6', '45c9d707-ab59-5c60-8e91-66e9c7deab29', '64ea9105-d220-5098-a37a-38e0e70dde77', 'fc56dc2c-b588-51ae-b7e8-9d6d7efcf84f', '791d79fd-0828-580c-b8bc-35c447a671a4', 'a3cfa624-adab-5b39-86e0-7e404c785908', 'ea874e17-0b37-535d-b306-bf88b2792695');

commit;
