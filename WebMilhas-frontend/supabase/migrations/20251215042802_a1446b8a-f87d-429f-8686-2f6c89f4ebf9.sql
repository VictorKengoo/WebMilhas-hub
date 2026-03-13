-- Fix 1: Improve increment_listing_views function with access controls
CREATE OR REPLACE FUNCTION public.increment_listing_views(listing_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Require authentication
  IF auth.uid() IS NULL THEN
    RETURN;
  END IF;
  
  -- Prevent self-viewing by sellers
  IF EXISTS (
    SELECT 1 FROM public.listings 
    WHERE id = listing_id AND seller_id = auth.uid()
  ) THEN
    RETURN;
  END IF;
  
  UPDATE public.listings
  SET views_count = views_count + 1
  WHERE id = listing_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Fix 2: Restrict reviews table to authenticated users only
DROP POLICY IF EXISTS "Reviews are viewable by everyone" ON public.reviews;

CREATE POLICY "Authenticated users can view reviews"
  ON public.reviews FOR SELECT
  TO authenticated
  USING (true);

-- Fix 3: Add notification creation via trigger for new messages
CREATE OR REPLACE FUNCTION public.create_message_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_conversation RECORD;
  v_recipient_id UUID;
  v_sender_name TEXT;
BEGIN
  -- Get conversation details
  SELECT * INTO v_conversation 
  FROM public.conversations 
  WHERE id = NEW.conversation_id;
  
  -- Determine recipient (the other party in the conversation)
  IF v_conversation.buyer_id = NEW.sender_id THEN
    v_recipient_id := v_conversation.seller_id;
  ELSE
    v_recipient_id := v_conversation.buyer_id;
  END IF;
  
  -- Get sender name
  SELECT COALESCE(display_name, full_name, 'Usuário') INTO v_sender_name
  FROM public.profiles
  WHERE id = NEW.sender_id;
  
  -- Create notification for recipient
  INSERT INTO public.notifications (user_id, type, title, message, data)
  VALUES (
    v_recipient_id,
    'message',
    'Nova mensagem',
    v_sender_name || ' enviou uma mensagem',
    jsonb_build_object(
      'conversation_id', NEW.conversation_id,
      'message_id', NEW.id,
      'sender_id', NEW.sender_id
    )
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for message notifications
DROP TRIGGER IF EXISTS notify_on_new_message ON public.messages;
CREATE TRIGGER notify_on_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.create_message_notification();

-- Create notification trigger for new transactions
CREATE OR REPLACE FUNCTION public.create_transaction_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_buyer_name TEXT;
  v_listing_title TEXT;
BEGIN
  -- Get buyer name
  SELECT COALESCE(display_name, full_name, 'Comprador') INTO v_buyer_name
  FROM public.profiles
  WHERE id = NEW.buyer_id;
  
  -- Get listing title
  SELECT title INTO v_listing_title
  FROM public.listings
  WHERE id = NEW.listing_id;
  
  -- Notify seller about new transaction
  INSERT INTO public.notifications (user_id, type, title, message, data)
  VALUES (
    NEW.seller_id,
    'transaction',
    'Nova proposta',
    v_buyer_name || ' fez uma proposta para: ' || v_listing_title,
    jsonb_build_object(
      'transaction_id', NEW.id,
      'listing_id', NEW.listing_id,
      'buyer_id', NEW.buyer_id,
      'proposed_price', NEW.proposed_price
    )
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for transaction notifications
DROP TRIGGER IF EXISTS notify_on_new_transaction ON public.transactions;
CREATE TRIGGER notify_on_new_transaction
  AFTER INSERT ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.create_transaction_notification();